"""Inspect device IPA independently of simulator build success."""
import hashlib,json,plistlib,struct,sys,zipfile
from pathlib import Path
ipa=Path(sys.argv[1]);root=Path(__file__).resolve().parents[1]
with zipfile.ZipFile(ipa) as z:
 app='Payload/DuelAtlasSwift.app/'
 info=plistlib.loads(z.read(app+'Info.plist'))
 assert {1,2}.issubset(set(info.get('UIDeviceFamily',[]))),'Expected iPhone and iPad support'
 assert app+'embedded.mobileprovision' not in z.namelist(),'Unexpected provisioning profile'
 for track in ['password.mp3','input-name.mp3','duel-ground.mp3','pharaoh-palace.mp3','card-touch.wav']:
  assert len(z.read(app+track))>1000,'Missing audio '+track
 binary=z.read(app+info['CFBundleExecutable'])
 magic,cpu,subtype,filetype,ncmds,sizeofcmds,flags,reserved=struct.unpack_from('<8I',binary)
 assert magic==0xfeedfacf and cpu==0x100000c and filetype==2,'Expected ARM64 Mach-O executable'
 offset=32;platforms=[]
 for _ in range(ncmds):
  cmd,size=struct.unpack_from('<II',binary,offset)
  if cmd==0x32:platforms.append(struct.unpack_from('<I',binary,offset+8)[0])
  offset+=size
 assert 2 in platforms,'Expected device iOS platform, not Simulator'
 cards=json.loads(z.read(app+'cards.json'))
 assert cards==json.loads((root/'public/data/cards.json').read_text(encoding='utf8'))
 assert not any(n.endswith(('.p12','.p8','.key')) for n in z.namelist())
 assert not any('/public/index.html' in n for n in z.namelist()),'Unexpected WebView payload'
 report={'version':info['CFBundleShortVersionString'],'bundleID':info['CFBundleIdentifier'],'minimumIOS':info['MinimumOSVersion'],'devices':['iPhone','iPad'],'audioBundled':True,'architecture':'ARM64','platform':'iOS device','catalogCount':len(cards),'catalogMatchesSource':True,'bytes':ipa.stat().st_size,'sha256':hashlib.sha256(ipa.read_bytes()).hexdigest(),'distributionSigned':False,'physicalDeviceInstallVerified':False}
 print(json.dumps(report,indent=2))
 (ipa.parent/'swift-ipa-validation.json').write_text(json.dumps(report,indent=2)+'\n')
