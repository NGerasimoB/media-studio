from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
from dialogue import label_words, review_regions
from remap_words import remap


def turn(a,b,voice):
    return dict(start=a,end=b,speaker=voice)


class TestDialogue(unittest.TestCase):
    def test_speaker_changes_inside_one_segment(self):
        words = [dict(start=x,end=x+.2,text=' слово') for x in (1,1.3,1.6)]
        turns = [turn(1,1.4,'A'), turn(1.4,1.99,'B')]
        result = list(label_words(words, turns))
        self.assertEqual([w['speaker'] for w in result], ['A',None,'B'])
        self.assertTrue(result[1]['review_speaker'])
        self.assertNotIn('speaker',words[0])
        out=remap({'duration':2,'words':result},{'clips':[{'start':1,'end':2,'rate':2}]})
        self.assertEqual([x['speaker'] for x in out['captions']], ['A',None,'B'])
        self.assertEqual(out['captions'][-1]['startMs'],300)
        self.assertTrue(out['captions'][1]['review_speaker'])

    def test_overlaps_not_arbitrarily_assigned(self):
        rows=[turn(0,1,'A'),turn(.6,2,'B')]
        words=[dict(start=.7,end=.9),dict(start=3,end=4)]
        self.assertTrue(all(w['review_speaker'] for w in label_words(words,rows)))
        self.assertEqual(review_regions(rows,words,4)[0]['why'],'turn_change')

    def test_short_interruption_may_be_missing(self):
        self.assertEqual(review_regions([turn(0,4,'A')],[],4)[0]['why'],'one_cluster_in_dialogue')
        self.assertIn('speech_gap',[r['why'] for r in review_regions(
            [turn(0,2,'A'),turn(2,4,'B')],[dict(start=0,end=1)],4)])
        with self.assertRaises(ValueError):
            list(label_words([],[]))


if __name__ == '__main__':
    unittest.main()
