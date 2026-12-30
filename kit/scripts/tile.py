import sys, subprocess, glob, math
from PIL import Image
d = sys.argv[1]; outp = sys.argv[2]
fs = sorted(glob.glob(d + '/p*.png'))
ims = [Image.open(f) for f in fs]
w, h = ims[0].size
cols = min(6, len(ims)); rows = math.ceil(len(ims)/cols)
sh = Image.new('RGB', (w*cols, h*rows), '#222')
for i, im in enumerate(ims): sh.paste(im, ((i%cols)*w, (i//cols)*h))
sh.save(outp); print(sh.size, len(ims))
