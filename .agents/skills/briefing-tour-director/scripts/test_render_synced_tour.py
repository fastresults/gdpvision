import unittest
from render_synced_tour import camera, screen_rect, state_at, validate_segment

class MotionRules(unittest.TestCase):
    def setUp(self):
        self.beats=[{'at':0,'anchor':'a','rect':[20,40,500,300],'zoom':1.1},
                    {'at':4,'spokenAt':4,'anchor':'b','rect':[1248,0,672,1080],'zoom':1.15}]

    def test_full_height_chart_never_clipped(self):
        r=[1248,0,672,1080]
        c=camera(r,1.15)
        self.assertEqual(c[0],1.0)
        self.assertEqual(screen_rect(r,c),r)

    def test_camera_and_outline_share_transform_at_every_frame(self):
        for f in range(240):
            s=state_at(self.beats,f/24,10)
            x,y,w,h=screen_rect(s['rect'],s['camera'])
            self.assertGreaterEqual(x,-0.01)
            self.assertGreaterEqual(y,-0.01)
            self.assertLessEqual(x+w,1920.01)
            self.assertLessEqual(y+h,1080.01)

    def test_hold_is_stationary(self):
        self.assertEqual(state_at(self.beats,1,10),state_at(self.beats,2.9,10))

    def test_glide_is_one_second_and_lands_by_spoken_word(self):
        self.assertEqual(state_at(self.beats,3,10)['rect'],state_at(self.beats,2,10)['rect'])
        self.assertEqual(state_at(self.beats,4,10)['rect'],[1236,0,684,1080])
        self.assertTrue(validate_segment({'id':'test','beats':self.beats},10))

    def test_constant_quarter_dim_during_motion(self):
        self.assertEqual(state_at(self.beats,3.5,10)['dim'],0.25)
        self.assertEqual(state_at(self.beats,0,10)['dim'],0)
        self.assertEqual(state_at(self.beats,10,10)['dim'],0)

    def test_zoom_never_exceeds_115_percent(self):
        self.assertEqual(camera([200,200,100,100],1.8)[0],1.15)

    def test_reject_short_hold(self):
        self.beats[1]['at']=2
        with self.assertRaisesRegex(ValueError,'insufficient hold'):
            validate_segment({'id':'test','beats':self.beats},10)

    def test_reject_late_arrival(self):
        self.beats[1]['spokenAt']=3
        with self.assertRaisesRegex(ValueError,'spoken phrase'):
            validate_segment({'id':'test','beats':self.beats},10)

    def test_reject_missing_or_offscreen_anchor(self):
        for r in ([0,0,0,100],[1900,0,100,100]):
            with self.assertRaises(ValueError):
                validate_segment({'id':'test','beats':[{'at':0,'anchor':'a','rect':r}]},10)

if __name__=='__main__':
    unittest.main()
