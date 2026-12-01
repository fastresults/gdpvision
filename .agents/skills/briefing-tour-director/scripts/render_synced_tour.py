#!/usr/bin/env python3
"""Anchor-locked, narration-timed 1080p tours. Holds are still; moves last one second.
A beat has at (arrival seconds), anchor, rect (measured source pixels), and zoom.
--check-only validates every frame and emits arrival/mid-glide stills.
--preview emits a narrated 480p motion reel per chapter before final rendering.
"""
import argparse
import json
import math
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

W, H, FPS = 1920, 1080, 24
GLIDE, MIN_HOLD, FADE, DIM, MAX_ZOOM = 1.0, 1.2, 0.5, 0.25, 1.15


def ease(t):
    t = max(0.0, min(1.0, t))
    return t*t*t*(t*(t*6-15)+10)  # zero velocity and acceleration at endpoints


def probe_duration(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
        'format=duration', '-of', 'csv=p=0', str(path)], text=True).strip())


def padded_rect(rect):
    x, y, w, h = rect
    pad = 12
    left, top = max(0, x-pad), max(0, y-pad)
    return [left, top, min(W, x+w+pad)-left, min(H, y+h+pad)-top]


def camera(rect, requested_zoom):
    x, y, w, h = rect
    # Fit the WHOLE target, including captions and keys, before deriving the camera.
    z = max(1.0, min(MAX_ZOOM, requested_zoom, W/w, H/h))
    cw, ch = W/z, H/z
    ox = max(0.0, min(W-cw, x+w/2-cw/2))
    oy = max(0.0, min(H-ch, y+h/2-ch/2))
    return z, ox, oy


def screen_rect(rect, cam):
    z, ox, oy = cam
    x, y, w, h = rect
    return [(x-ox)*z, (y-oy)*z, w*z, h*z]


def state_at(beats, seconds, duration):
    prev = beats[0]
    target = padded_rect(prev['rect'])
    z = prev.get('zoom', 1.08)
    ring = 1.0
    for nxt in beats[1:]:
        arrive = nxt['at']
        if seconds >= arrive:
            prev = nxt
            target = padded_rect(prev['rect'])
            z = prev.get('zoom', 1.08)
            continue
        if seconds > arrive-GLIDE:
            u = ease((seconds-arrive+GLIDE)/GLIDE)
            a, b = padded_rect(prev['rect']), padded_rect(nxt['rect'])
            target = [aa+(bb-aa)*u for aa, bb in zip(a,b)]
            z = prev.get('zoom',1.08)+(nxt.get('zoom',1.08)-prev.get('zoom',1.08))*u
            # The ring recedes during transit, rather than calling attention to empty space.
            ring = 1-0.9*math.sin(math.pi*u)**2
        break
    envelope = min(ease(seconds/FADE), ease((duration-seconds)/FADE))
    return {'rect': target, 'camera': camera(target,z), 'dim': DIM*envelope,
            'ring': ring*envelope}


def draw_frame(base, state, size=(W,H)):
    z, ox, oy = state['camera']
    # One floating-point inverse transform for image and overlay; no integer crop rounding.
    cropped = base.transform((W,H), Image.Transform.AFFINE,
        (1/z,0,ox,0,1/z,oy), resample=Image.Resampling.BICUBIC)
    x,y,w,h = screen_rect(state['rect'],state['camera'])
    scale=2
    # Supersample ONLY the overlay; hold frames are cached by the encoder.
    mask=Image.new('L',(W*scale,H*scale),0)
    d=ImageDraw.Draw(mask)
    box=(x*scale,y*scale,(x+w)*scale,(y+h)*scale)
    d.rounded_rectangle(box,radius=14*scale,fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(1.25*scale)).resize((W,H),Image.Resampling.LANCZOS)
    alpha=mask.point(lambda v: round((255-v)*state['dim']))
    overlay=Image.new('RGBA',(W,H),(12,16,22,0))
    overlay.putalpha(alpha)
    result=Image.alpha_composite(cropped.convert('RGBA'),overlay)
    outline=Image.new('RGBA',(W*scale,H*scale),(0,0,0,0))
    ImageDraw.Draw(outline).rounded_rectangle(box,radius=14*scale,
        outline=(196,152,68,round(220*state['ring'])),width=3*scale)
    result=Image.alpha_composite(result,outline.resize((W,H),Image.Resampling.LANCZOS)).convert('RGB')
    return result if size==(W,H) else result.resize(size,Image.Resampling.LANCZOS)


def validate_segment(seg,duration):
    beats=seg.get('beats',[])
    if not beats or beats[0]['at'] != 0:
        raise ValueError(f"{seg['id']}: start with a measured target at 0 seconds")
    for i,b in enumerate(beats):
        if not b.get('anchor'):
            raise ValueError(f"{seg['id']}: missing anchor identity")
        r=b['rect']
        if len(r)!=4 or not all(math.isfinite(v) for v in r):
            raise ValueError(f"{seg['id']}: invalid rectangle")
        x,y,w,h=r
        if w<=0 or h<=0 or x<0 or y<0 or x+w>W+0.01 or y+h>H+0.01:
            raise ValueError(f"{seg['id']}: anchor off screen: {b['anchor']}")
        if i and b['at']-beats[i-1]['at'] < GLIDE+MIN_HOLD:
            raise ValueError(f"{seg['id']}: insufficient hold before {b['anchor']}")
        if b.get('spokenAt') is not None and b['at']>b['spokenAt']+1/FPS:
            raise ValueError(f"{seg['id']}: target arrives after its spoken phrase")
    if duration-beats[-1]['at']<MIN_HOLD:
        raise ValueError(f"{seg['id']}: insufficient closing hold")
    for f in range(math.ceil(duration*FPS)+1):
        s=state_at(beats,min(duration,f/FPS),duration)
        x,y,w,h=screen_rect(s['rect'],s['camera'])
        if x<-.02 or y<-.02 or x+w>W+.02 or y+h>H+.02:
            raise ValueError(f"{seg['id']}: spotlight clipped at {f/FPS:.3f}s")
    return True


def encode(base,beats,duration,out,size=(W,H),times=None):
    width,height=size
    ts=times if times is not None else [f/FPS for f in range(round(duration*FPS))]
    proc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24',
        '-s',f'{width}x{height}','-r',str(FPS),'-i','-','-an','-c:v','libx264',
        '-threads','2','-pix_fmt','yuv420p','-preset','fast','-crf','19',str(out)],stdin=subprocess.PIPE)
    last=None
    payload=None
    try:
        if proc.stdin is None:
            raise RuntimeError('Encoder pipe not available')
        for t in ts:
            state=state_at(beats,t,duration)
            signature=json.dumps(state,sort_keys=True)
            if signature!=last:
                payload=draw_frame(base,state,size).tobytes()
                last=signature
            proc.stdin.write(payload)
        proc.stdin.close()
        if proc.wait()!=0:
            raise RuntimeError(f'Encoding failed: {out}')
    finally:
        if proc.poll() is None:
            proc.kill()
    return len(ts)/FPS


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--plan',required=True)
    ap.add_argument('--check-only',action='store_true')
    ap.add_argument('--preview',action='store_true')
    args=ap.parse_args()
    plan=json.loads(Path(args.plan).read_text())
    fd,ad=Path(plan['frames_dir']),Path(plan['audio_dir'])
    checks=Path(plan.get('check_dir',Path(args.plan).parent/'check_frames'))
    checks.mkdir(parents=True,exist_ok=True)
    chapters=[]
    durations=[]
    cursor=0
    for seg in plan['segments']:
        dur=round((probe_duration(ad/seg['audio'])+0.35)*FPS)/FPS
        validate_segment(seg,dur)
        durations.append(dur)
        chapters.append(dict(seg['chapter'],startSec=round(cursor,3)))
        cursor+=dur
        base=Image.open(fd/seg['img']).convert('RGB')
        if base.size!=(W,H):
            raise ValueError(f"{seg['id']}: capture must be 1920x1080")
        if args.check_only:
            for i,b in enumerate(seg['beats']):
                t=max(FADE,b['at'])
                draw_frame(base,state_at(seg['beats'],t,dur)).save(checks/f"{seg['id']}_arrival_{i}.png")
                if i:
                    draw_frame(base,state_at(seg['beats'],b['at']-GLIDE/2,dur)).save(checks/f"{seg['id']}_glide_{i}.png")
    if args.check_only:
        print(f'Validated every frame of {len(chapters)} chapters; review stills: {checks}')
        return
    with tempfile.TemporaryDirectory() as tmp:
        tp=Path(tmp)
        vids=[]
        for seg,dur in zip(plan['segments'],durations):
            base=Image.open(fd/seg['img']).convert('RGB')
            if args.preview:
                # Review every transition plus its neighboring holds, not a silent still montage.
                intervals=[(0,min(2.5,dur))]+[(max(0,b['at']-2),min(dur,b['at']+1.5)) for b in seg['beats'][1:]]
                raw=tp/f"{seg['id']}_raw.mp4"
                times=[a+f/FPS for a,b in intervals for f in range(round((b-a)*FPS))]
                encode(base,seg['beats'],dur,raw,(854,480),times)
                audio_parts=';'.join(f'[1:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[a{i}]' for i,(a,b) in enumerate(intervals))
                chain=''.join(f'[a{i}]' for i in range(len(intervals)))
                out=checks/f"{seg['id']}_motion.mp4"
                subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-i',str(ad/seg['audio']),
                    '-filter_complex',audio_parts+';'+chain+f'concat=n={len(intervals)}:v=0:a=1[a]',
                    '-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-shortest','-movflags','+faststart',str(out)],check=True)
            else:
                out=tp/f"{seg['id']}.mp4"
                encode(base,seg['beats'],dur,out)
                vids.append(out)
                if seg['id']==plan['poster_segment']:
                    draw_frame(base,state_at(seg['beats'],1,dur)).save(plan['out_poster'],quality=92)
            print(f"Rendered {seg['id']}",flush=True)
        if args.preview:
            return
        listing=tp/'videos.txt'
        listing.write_text('\n'.join(f"file '{v}'" for v in vids))
        vcat=tp/'video.mp4'
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(listing),'-c','copy',str(vcat)],check=True)
        audios=[]
        for i,(seg,dur) in enumerate(zip(plan['segments'],durations)):
            out=tp/f'{i}.wav'
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(ad/seg['audio']),'-af',
                f'loudnorm=I=-16:TP=-1.5:LRA=11,apad,atrim=duration={dur}',
                '-ar','48000','-ac','2',str(out)],check=True)
            audios.append(out)
        listing=tp/'audios.txt'
        listing.write_text('\n'.join(f"file '{a}'" for a in audios))
        narr=tp/'narr.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(listing),'-c','copy',str(narr)],check=True)
        cmd=['ffmpeg','-v','error','-y','-i',str(vcat),'-i',str(narr)]
        music=plan.get('music_bed') or plan.get('music_file')
        if music and Path(music).exists():
            cmd+=['-stream_loop','-1','-i',str(music),'-filter_complex',
                '[1:a]asplit=2[n][side];[2:a]volume=0.08[m];[m][side]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[d];[n][d]amix=inputs=2:duration=first:normalize=0[a]',
                '-map','0:v','-map','[a]']
        else:
            cmd+=['-map','0:v','-map','1:a']
        cmd+=['-c:v','copy','-c:a','aac','-ar','48000','-ac','2','-b:a','192k','-t',str(cursor),'-movflags','+faststart',str(plan['out_video'])]
        subprocess.run(cmd,check=True)
    Path(plan['out_chapters']).write_text(json.dumps(chapters,indent=2))
    print(f"Rendered {plan['out_video']}: {cursor:.3f}s, {len(chapters)} chapters")

if __name__=='__main__':
    main()
