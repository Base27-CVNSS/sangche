from pathlib import Path
from base64 import b64encode
p=Path('index.html').read_text()
for f in ('data.js','app.js'):
 p=p.replace(f'<script src="{f}"></script>', '<script>'+Path(f).read_text().replace('</script','<\\/script')+'</script>')
p=p.replace('href="global.sql" download','href="data:application/sql;base64,'+b64encode(Path('global.sql').read_bytes()).decode()+'" download="global.sql"')
Path('SangChe.html').write_text(p)
