"""Generate rights-cleared synthetic fixtures, never real meter/customer data."""
from pathlib import Path
import json, hashlib
import pymupdf as fitz
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent / 'fixtures'
root.mkdir(exist_ok=True)
doc = fitz.open()
page = doc.new_page(width=612, height=792)
page.draw_rect(fitz.Rect(0, 0, 612, 95), color=None, fill=(.06,.18,.19))
page.insert_text((40,55), 'Meter Check - SYNTHETIC CORRECTION NOTE', fontsize=19, color=(1,1,1))
lines = [
    'Fictional practice evidence - not a real inspection or meter.',
    'Meter ID: MC-DEMO-01', 'Reading month: 2026-11',
    'Verified reading: 1260 kWh', 'Check status: Checked',
    'Work note: Correct the synthetic November transcription to 1260 kWh.',
    'This document supplies evidence, not permission to save a change.'
]
for i, text in enumerate(lines):
    page.insert_text((40,135+i*45), text, fontsize=12)
doc.save(root/'november-correction-note.pdf', garbage=4, deflate=True)

font_path = Path('C:/Windows/Fonts/arial.ttf')
def font(size): return ImageFont.truetype(str(font_path), size)
def screen(name, reading):
    img=Image.new('RGB',(1000,650),'#f2f6f5'); d=ImageDraw.Draw(img)
    d.rectangle((0,0,1000,100),fill='#102e30')
    d.text((35,24),'METER CHECK | SYNTHETIC PRACTICE',font=font(30),fill='white')
    d.rounded_rectangle((35,125,965,605),radius=18,fill='white',outline='#819693',width=2)
    for y,text,size in [(155,'Meter ID: MC-DEMO-01',30),(225,'Reading month: 2026-11',30),
                        (300,f'Verified reading: {reading} kWh',38),(390,'Check status: Checked',28),
                        (490,'Fictional evidence only. No approval or write.',22)]:
        d.text((65,y),text,font=font(size),fill='#162c2e')
    img.save(root/name)
    return img
clear=screen('november-meter-clear.png',1260)
screen('november-meter-conflict.png',1280)
# This deliberate crop hides identity and month; do not infer them.
clear.crop((35,285,965,570)).save(root/'november-meter-cropped.png')
(root/'unsupported.csv').write_text('meter_id,month,reading\nMC-DEMO-01,2026-11,1260\n',encoding='utf-8')
(root/'unreadable.png').write_bytes(b'Not a valid PNG; intentional processing-error fixture.\n')
(root/'README.txt').write_text('Synthetic course fixtures generated with make-fixtures.py. PDF and original PNGs are the sources.\nThe crop hides meter identity and month. The conflicting screenshot says 1280.\nCSV is unsupported; unreadable.png exercises decoder failure. Do not alter originals for evidence.\n',encoding='utf-8')
manifest={p.name:{'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size} for p in root.iterdir() if p.suffix in ['.pdf','.png','.csv']}
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print(json.dumps(manifest,indent=2))
