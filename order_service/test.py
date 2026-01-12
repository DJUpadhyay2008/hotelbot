import qrcode

url = "http://letschatwithme.com/"
img = qrcode.make(url)
img.save("highwayaddaqr.png")
