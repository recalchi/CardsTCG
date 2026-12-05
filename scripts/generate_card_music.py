"""Original Duel Atlas ambient loop. No sampled or transcribed game music."""
import math, struct, wave
from pathlib import Path
rate=22050; duration=24
notes=[57,64,69,71,60,67,72,76,55,62,67,74,52,59,64,67]
out=Path(__file__).resolve().parents[1]/'public/audio/atlas-card-room.wav'
samples=[]
for i in range(rate*duration):
 t=i/rate; value=0
 for n,midi in enumerate(notes):
  age=t-n*1.5
  if 0 <= age < 5:
   f=440*2**((midi-69)/12)
   env=min(age/.035,1)*math.exp(-age/1.2)
   value+=.18*env*(math.sin(2*math.pi*f*age)+.22*math.sin(2*math.pi*f*2*age))
 fade=min(t/1.5,1,(duration-t)/2)
 samples.append(struct.pack('<h',round(max(-1,min(1,value*fade))*32767)))
with wave.open(str(out),'wb') as w:
 w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(b''.join(samples))
print(out)
