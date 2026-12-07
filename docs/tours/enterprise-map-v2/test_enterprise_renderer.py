import unittest
import enterprise_renderer as r
class ReviewedMotion(unittest.TestCase):
 def setUp(self):self.chapters=[r.prep(r.build(c[0])) for c in r.CH]
 def test_zoom_cap(self):
  for ch in self.chapters:
   for b in ch['beats']:self.assertLessEqual(b['cam'][0],1.15)
 def test_arrive_before_phrase(self):
  for ch in self.chapters:
   for b in ch['beats'][1:]:self.assertLessEqual(b['at'],b['spokenAt'])
 def test_minimum_holds(self):
  for ch in self.chapters:
   for a,b in zip(ch['beats'],ch['beats'][1:]):self.assertGreaterEqual(b['at']-a['at']-1,1.2-1e-6)
 def test_quarter_dimming(self):
  self.assertEqual(r.state(self.chapters[0],10)['dim'],.25)
 def test_stationary_camera(self):
  ch=self.chapters[0];self.assertEqual(r.state(ch,2)['cam'],r.state(ch,3)['cam'])
 def test_camera_outline_same_transform(self):
  ch=self.chapters[0]
  for t in (9.8,10.3,10.8,11.3):
   st=r.state(ch,t);x,y,w,h=st['spot'];actual=r.rect_s(st['cam'],st['spot'],0);c,l,tp=st['cam']
   self.assertEqual(actual,[(x-l)*c,(y-tp)*c,(x+w-l)*c,(y+h-tp)*c])
 def test_all_chambers_targeted(self):
  ch=next(c for c in self.chapters if c['id']=='chambers')
  for i in range(1,11):self.assertIn(r.A[f'wiring-item-chamber-{i:02}'],[b['spot'] for b in ch['beats']])
 def test_measured_event(self):self.assertEqual(r.EVENT,[841.34375,777.375,24.015625,10])
 def test_no_clipped_spot(self):
  for ch in self.chapters:
   for b in ch['beats']:
    rect=r.rect_s(b['cam'],b['spot'],0)
    self.assertGreaterEqual(rect[0],0);self.assertGreaterEqual(rect[1],0)
    self.assertLessEqual(rect[2],1920);self.assertLessEqual(rect[3],1080)
if __name__=='__main__':unittest.main()
