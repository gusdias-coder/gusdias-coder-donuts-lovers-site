"""Run from the project root with a local server on port 3000."""
from playwright.sync_api import sync_playwright
import base64, subprocess, sys, shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    for w,h,name in [(1280,720,'entrada'),(720,1280,'entrada-mobile')]:
        page=browser.new_page()
        page.on('pageerror',lambda e:print(e))
        page.goto('http://localhost:3000/cinema/render.html')
        page.evaluate(f'film({w},{h})')
        def frame(i): return base64.b64decode(page.evaluate(f'frame({i}/60)'))
        if '--sample' in sys.argv:
            for i in (12,92,147,181,245):open(f'../{name}{i}.jpg','wb').write(frame(i))
        else:
            with subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-','-an','-vcodec','libx264','-pix_fmt','yuv420p','-crf','21','-preset','veryfast','-movflags','+faststart',f'assets/{name}-v4.mp4'],stdin=subprocess.PIPE) as proc:
                for i in range(300):
                    proc.stdin.write(frame(i))
                proc.stdin.close()
                if proc.wait():raise RuntimeError('FFmpeg')
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'assets/{name}-v4.mp4','-frames:v','1','-quality','87',f'assets/{name}-v4.webp'],check=True)
        page.close()
