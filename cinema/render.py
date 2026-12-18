"""Run from the project root with a local server on port 3000."""
from playwright.sync_api import sync_playwright
import base64, subprocess, sys, shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    for w,h,name in [(1440,900,'entrada'),(810,1440,'entrada-mobile')]:
        page=browser.new_page()
        page.on('pageerror',lambda e:print(e))
        page.goto('http://localhost:3000/cinema/render.html')
        page.evaluate(f'film({w},{h})')
        def frame(i): return base64.b64decode(page.evaluate(f'frame({i}/30)'))
        if '--sample' in sys.argv:
            for i in (0,28,65,94,119,135,155):open(f'../{name}{i}.jpg','wb').write(frame(i))
        else:
            with subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-an','-vcodec','libx264','-pix_fmt','yuv420p','-crf','21','-preset','medium','-movflags','+faststart',f'assets/{name}-v3.mp4'],stdin=subprocess.PIPE) as proc:
                for i in range(174):
                    proc.stdin.write(frame(i))
                proc.stdin.close()
                if proc.wait():raise RuntimeError('FFmpeg')
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'assets/{name}-v3.mp4','-frames:v','1','-quality','87',f'assets/{name}-v3.webp'],check=True)
        page.close()
