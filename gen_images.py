"""Movie reel ki tasveerein, apne laptop par (free, offline): DreamShaper 8 (SD1.5) + LCM LoRA.
Chalao .venv-img se:  .venv-img/Scripts/python gen_images.py out/<slug>/script-movie.json
Har beat ka `image` prompt -> out/<slug>/img/NN.png (1080x1920). Asli insaan ka chehra nahi banta (prompt me hai)."""
import json
import sys
from pathlib import Path

import torch
from diffusers import AutoPipelineForText2Image, LCMScheduler
from PIL import Image, ImageFilter

NEG = "text, watermark, logo, caption, letters, deformed, extra limbs, cartoon, lowres, blurry, bright, daylight, face closeup, realistic face"


def main(script):
    script = Path(script)
    out = script.parent / "img"
    out.mkdir(exist_ok=True)
    beats = json.loads(script.read_text(encoding="utf-8"))["beats"]
    pipe = AutoPipelineForText2Image.from_pretrained("Lykon/dreamshaper-8", torch_dtype=torch.float16, variant="fp16", safety_checker=None)
    pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
    pipe.load_lora_weights("latent-consistency/lcm-lora-sdv1-5")
    pipe.fuse_lora()
    pipe.enable_model_cpu_offload()
    for b in beats:
        f = out / f"{b['n']:02d}.png"
        if f.exists():
            continue
        g = torch.Generator("cpu").manual_seed(1000 + b["n"])
        img = pipe(b["image"], negative_prompt=NEG + (", person, woman, girl, man, human, face, portrait, body" if b.get("obj") else ""), num_inference_steps=7, guidance_scale=1.5, width=512, height=896, generator=g).images[0]
        img = img.resize((1080, 1890), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.4))
        canvas = Image.new("RGB", (1080, 1920), (0, 0, 0))
        canvas.paste(img, (0, 15))
        canvas.save(f)
        print("ban gayi", f.name, flush=True)


if __name__ == "__main__":
    main(sys.argv[1])
