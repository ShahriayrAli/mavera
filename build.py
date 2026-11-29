"""Builds dist/mavera.html : one self-contained file (css + js + models inlined)."""
import base64,os,re
h=open('index.html').read()
css=open('style.css').read()
js=open('app.js').read()
models={n[:-4]:base64.b64encode(open('models/'+n,'rb').read()).decode() for n in os.listdir('models') if n.endswith('.glb')}
h=h.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
data='<script>window.MAVERA_MODELS='+str(models).replace("'",'"')+';</script>'
h=h.replace('<script src="app.js"></script>',data+'<script>'+js+'</script>')
os.makedirs('dist',exist_ok=True);open('dist/mavera.html','w').write(h)
print(len(h)/1e6,'MB')
