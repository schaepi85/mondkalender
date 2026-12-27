import {
  Apple, Bug, CakeSlice, Carrot, Droplets, Flower2, Footprints, Hand, HandHelping, Leaf, Moon, Archive, PaintRoller, Palette, Recycle, Salad, Scissors,
  Shirt, Shovel, Smile, Sofa, Sparkles, SprayCan, Sprout, Stethoscope, Sun, Trees, Waves, Wind, AppWindow, Bubbles, Fence, Wheat, CircleDot, Soup, Clover, Package, type LucideIcon,
} from 'lucide-react';

export const ZEICHNUNG: Record<string, LucideIcon> = {
  'fenster-putzen': AppWindow, 'waesche-waschen': Shirt, hausputz: Bubbles, lueften: Wind, malen: PaintRoller, ausmisten: Recycle, umraeumen: Sofa,
  backen: CakeSlice, einkochen: Archive, einmotten: Package, schuhe: Footprints, schimmel: SprayCan,
  'haare-schneiden': Scissors, 'haare-faerben': Palette, dauerwelle: Waves, nagelpflege: Hand, 'eingewachsene-naegel': HandHelping, gesichtspflege: Sun,
  hautreinigung: Sparkles, warzen: CircleDot, zahnarzt: Smile, eingriffe: Stethoscope, 'leicht-essen': Soup,
  giessen: Droplets, duengen: Clover, wurzelgemuese: Carrot, blattgemuese: Salad, blumen: Flower2, fruchtgemuese: Apple, umtopfen: Sprout, jaeten: Shovel,
  ernten: Wheat, schneiden: Trees, schaedlinge: Bug, rasen: Fence, kraeuter: Leaf,
};
export const Ersatz = Moon;
