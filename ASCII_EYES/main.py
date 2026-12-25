
import cv2
import numpy as np
import pygame
import random
import sys

# ==========================================
# CONFIGURATION
# ==========================================

VIDEO_PATH = "eyes.mp4"

COLS = 100
CELL_W = 8
CELL_H = 12

FONT_SIZE = 12
FPS = 30
INTRO_DURATION = 2.0

ASCII_CHARS = " .:-=+*#%@"

BACKGROUND = (2, 2, 8)

# RGB COLORS
COLOR_BOOST = 1.15
COLOR_LEVELS = 6

# GLOW EFFECT
GLOW_ENABLED = True
GLOW_INTENSITY = 0.45

# CINEMATIC DEPTH
DEPTH_ENABLED = True
DEPTH_STRENGTH = 0.75
DEPTH_SHADOW_LAYERS = 2
DEPTH_SHADOW_COLOR = (8, 12, 25)

# ==========================================
# LOAD VIDEO
# ==========================================

def load_video(path, cols):

    cap = cv2.VideoCapture(path)

    if not cap.isOpened():
        print("ERROR: Cannot open video:", path)
        sys.exit(1)

    video_fps = cap.get(cv2.CAP_PROP_FPS)

    if not video_fps or video_fps <= 0:
        video_fps = FPS

    frames = []
    rows = None

    print("Loading video...")

    while True:

        ret, frame = cap.read()

        if not ret:
            break

        rgb = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2RGB
        )

        h, w = rgb.shape[:2]

        if rows is None:

            aspect = h / w

            rows = max(
                1,
                int(aspect * cols * CELL_W / CELL_H)
            )

        small = cv2.resize(
            rgb,
            (cols, rows),
            interpolation=cv2.INTER_AREA
        )

        gray = cv2.cvtColor(
            small,
            cv2.COLOR_RGB2GRAY
        )

        frames.append((small, gray))

    cap.release()

    if not frames:

        print("ERROR: No frames found.")
        sys.exit(1)

    print("Loaded", len(frames), "frames.")
    print("Converting to ASCII...")

    all_gray = np.stack(
        [f[1] for f in frames]
    )

    lo = np.percentile(all_gray, 5)
    hi = np.percentile(all_gray, 95)

    if hi - lo < 1:
        hi = lo + 1

    ascii_frames = []

    num_chars = len(ASCII_CHARS) - 1

    for rgb, gray in frames:

        brightness = np.clip(
            (gray.astype(np.float32) - lo) / (hi - lo),
            0,
            1
        )

        indices = (
            brightness * num_chars
        ).astype(np.uint8)

        colors = np.clip(
            rgb.astype(np.float32) * COLOR_BOOST,
            0,
            255
        ).astype(np.uint8)

        ascii_frames.append((
            indices,
            colors,
            brightness
        ))

    del frames, all_gray

    print("Video processing complete!")

    return ascii_frames, rows, video_fps


# ==========================================
# COLOR QUANTIZATION
# ==========================================

def quantize_color(color):

    step = 255 / (COLOR_LEVELS - 1)

    return tuple(
        max(0, min(255, int(round(int(v) / step) * step)))
        for v in color
    )


# ==========================================
# CHARACTER CACHE
# ==========================================

def get_character(font, cache, idx, color):

    key = (idx, color)

    if key not in cache:

        cache[key] = font.render(
            ASCII_CHARS[idx],
            True,
            color
        )

    return cache[key]


# ==========================================
# FAST GLOW EFFECT
# ==========================================

def draw_glow(
    screen,
    colors,
    brightness,
    win_w,
    win_h
):

    if not GLOW_ENABLED:
        return

    mask = np.clip(
        (brightness - 0.35) / 0.65,
        0,
        1
    )[..., None]

    glow = (
        colors.astype(np.float32)
        * mask
        * GLOW_INTENSITY
    ).astype(np.uint8)

    glow = cv2.GaussianBlur(
        glow,
        (0, 0),
        sigmaX=1.5
    )

    glow = cv2.resize(
        glow,
        (win_w, win_h),
        interpolation=cv2.INTER_LINEAR
    )

    surface = pygame.surfarray.make_surface(
        np.transpose(glow, (1, 0, 2))
    )

    screen.blit(
        surface,
        (0, 0),
        special_flags=pygame.BLEND_RGB_ADD
    )


# ==========================================
# CINEMATIC ASCII RENDERING
# ==========================================

def draw_frame(
    screen,
    frame,
    font,
    cache,
    win_w,
    win_h
):

    indices, colors, brightness = frame

    rows, cols = indices.shape

    # Glow behind ASCII
    draw_glow(
        screen,
        colors,
        brightness,
        win_w,
        win_h
    )

    for r in range(rows):

        y = r * CELL_H

        for c in range(cols):

            idx = int(indices[r, c])

            if idx == 0:
                continue

            light = float(brightness[r, c])

            color = colors[r, c]

            if DEPTH_ENABLED:

                # Cinematic depth lighting
                factor = (
                    0.45
                    + (light ** 0.7) * DEPTH_STRENGTH
                )

                color = np.clip(
                    color.astype(np.float32) * factor,
                    0,
                    255
                ).astype(np.uint8)

                # Foreground highlights
                if light > 0.70:

                    color = np.clip(
                        color.astype(np.float32) * 1.20,
                        0,
                        255
                    ).astype(np.uint8)

            color = quantize_color(color)

            x = c * CELL_W

            # 3D extrusion shadows
            if DEPTH_ENABLED and light > 0.40:

                shadow = get_character(
                    font,
                    cache,
                    idx,
                    DEPTH_SHADOW_COLOR
                )

                for layer in range(
                    DEPTH_SHADOW_LAYERS,
                    0,
                    -1
                ):

                    offset = layer * 2

                    screen.blit(
                        shadow,
                        (
                            x + offset,
                            y + offset
                        )
                    )

            # Main RGB character
            char_surface = get_character(
                font,
                cache,
                idx,
                color
            )

            screen.blit(
                char_surface,
                (x, y)
            )


# ==========================================
# INTRO PARTICLES
# ==========================================

def create_particles(
    first_frame,
    win_w,
    win_h,
    font,
    cache
):

    indices, colors, brightness = first_frame

    rows, cols = indices.shape

    particles = []

    for r in range(rows):

        for c in range(cols):

            idx = int(indices[r, c])

            if idx == 0:
                continue

            color = quantize_color(
                colors[r, c]
            )

            surface = get_character(
                font,
                cache,
                idx,
                color
            )

            sx = random.randint(
                -50,
                win_w + 50
            )

            sy = random.randint(
                -50,
                win_h + 50
            )

            tx = c * CELL_W
            ty = r * CELL_H

            particles.append((
                sx, sy, tx, ty, surface
            ))

    return particles


# ==========================================
# MAIN APPLICATION
# ==========================================

def main():

    pygame.init()

    ascii_frames, rows, video_fps = load_video(
        VIDEO_PATH,
        COLS
    )

    win_w = COLS * CELL_W
    win_h = rows * CELL_H

    screen = pygame.display.set_mode(
        (win_w, win_h)
    )

    pygame.display.set_caption(
        "Cinematic RGB 3D ASCII Eyes"
    )

    clock = pygame.time.Clock()

    font = pygame.font.SysFont(
        "consolas,courier,monospace",
        FONT_SIZE,
        bold=True
    )

    cache = {}

    print("Preparing intro...")

    particles = create_particles(
        ascii_frames[0],
        win_w,
        win_h,
        font,
        cache
    )

    print("Animation ready!")

    running = True

    elapsed = 0.0
    frame_idx = 0

    playback_time = 0.0

    frame_duration = 1.0 / video_fps

    # ======================================
    # MAIN LOOP
    # ======================================

    while running:

        dt = clock.tick(FPS) / 1000.0

        dt = min(dt, 0.1)

        elapsed += dt

        for event in pygame.event.get():

            if event.type == pygame.QUIT:

                running = False

            elif event.type == pygame.KEYDOWN:

                if event.key == pygame.K_ESCAPE:

                    running = False

        screen.fill(BACKGROUND)

        # INTRO ANIMATION
        if elapsed < INTRO_DURATION:

            t = elapsed / INTRO_DURATION

            ease = 1 - (1 - t) ** 3

            for sx, sy, tx, ty, surface in particles:

                x = sx + (tx - sx) * ease
                y = sy + (ty - sy) * ease

                screen.blit(
                    surface,
                    (int(x), int(y))
                )

        # VIDEO PLAYBACK
        else:

            playback_time += dt

            steps = int(
                playback_time / frame_duration
            )

            if steps > 0:

                frame_idx = (
                    frame_idx + steps
                ) % len(ascii_frames)

                playback_time -= (
                    steps * frame_duration
                )

            draw_frame(
                screen,
                ascii_frames[frame_idx],
                font,
                cache,
                win_w,
                win_h
            )

        pygame.display.flip()

    pygame.quit()


if __name__ == "__main__":
    main()
