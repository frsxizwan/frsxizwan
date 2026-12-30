/* KANCIL, a small game for the NES. Sang Kancil the mousedeer crosses the river on the backs of crocodiles. */
#include "tiles.h"
typedef unsigned char u8;
typedef unsigned int u16;
#define PPU_CTRL (*(volatile u8*)0x2000)
#define PPU_MASK (*(volatile u8*)0x2001)
#define PPU_STAT (*(volatile u8*)0x2002)
#define PPU_ADDR (*(volatile u8*)0x2006)
#define PPU_DATA (*(volatile u8*)0x2007)
#define APU ((volatile u8*)0x4000)
#define PAD (*(volatile u8*)0x4016)
#define OAM ((u8*)0x0200)

extern volatile u8 ticks, ready;
extern u8 scroll, table, new, strip[4], mask;
extern u16 spot;
#pragma zpsym("ticks")
#pragma zpsym("ready")
#pragma zpsym("scroll")
#pragma zpsym("table")
#pragma zpsym("new")
#pragma zpsym("strip")
#pragma zpsym("mask")
#pragma zpsym("spot")

#define A_KEY 0x80
#define B_KEY 0x40
#define START 0x10
#define UP 0x08

#define RIVER 20              /* the row of tiles the crocodiles lie in */
#define SURFACE 163           /* where feet touch a back */
#define HERO 56

static const u8 palette[32] = {
  0x0F, 0x04, 0x25, 0x38,  0x0F, 0x25, 0x27, 0x0C,  0x0F, 0x1C, 0x1A, 0x38,  0x0F, 0x04, 0x25, 0x38,
  0x0F, 0x06, 0x27, 0x37,  0x0F, 0x28, 0x21, 0x38,  0x0F, 0x11, 0x21, 0x31,  0x0F, 0x27, 0x37, 0x30 };
/* one period per note of a pentatonic scale, from C4 */
static const u16 notes[] = { 0, 427, 380, 338, 284, 253, 213, 189, 169, 142, 126, 106 };
static const u8 tune[32] = { 6, 0, 8, 7, 6, 0, 4, 0, 5, 0, 6, 5, 4, 0, 3, 0, 6, 0, 8, 7, 9, 0, 8, 0, 7, 6, 5, 7, 6, 0, 0, 0 };
static const u8 bass[8] = { 1, 1, 4, 4, 2, 2, 3, 1 };

u8 solid[64];          /* for each column of tiles on screen: 0 is water, or the number of the crocodile */
static u8 left, part, id, edge;    /* what is being laid out: tiles left, tile within it, crocodile number */
u8 pad, held, press, seed = 77, song, beat, dead, ground, last, coyote, shown;
u16 x, speed, y;       /* distance in tiles*8, fractions of a pixel; height above the top, times 256 */
static u8 fine;
static int fall;
u16 score, best;

static u8 rnd(void) {
  if (seed & 0x80) seed = (seed << 1) ^ 0x1D; else seed <<= 1;
  return seed;
}
static void wait(void) {
  ready = 1;
  while (ready) ;
}
static void readpad(void) {
  static u8 i;
  held = pad;
  PAD = 1;
  PAD = 0;
  for (i = 0; i < 8; ++i) pad = (pad << 1) | (PAD & 1);
  press = pad & ~held;
}

/* --- the river, one column at a time --- */
static u8 water;              /* tiles of water left before the next crocodile */
static void column(u8 c) {
  static u8 odd;
  odd = c & 1;
  strip[2] = (c & 2) ? T_FLAT1 : T_WAVE + odd;
  strip[3] = T_FLAT1;
  if (edge) {                 /* the bank at the start */
    solid[c] = 255;
    strip[0] = T_GRASS + odd; strip[1] = strip[2] = strip[3] = T_EARTH + odd;
    if (edge <= 2) { strip[0] = T_SHORE + odd; strip[1] = strip[2] = strip[3] = T_SHOREL + odd; }
    if (edge == 1) solid[c] = 0;
    --edge;
    return;
  }
  if (water) {
    --water;
    solid[c] = 0;
    strip[0] = T_FLAT1; strip[1] = T_FLAT1;
    if (!water) {
      part = 0;
      if (++id > 250) id = 1;
      left = 6 + ((rnd() >> 3) & 2);
      if (score < 12) left += 2;
    }
    return;
  }
  if (part < 2) { strip[0] = T_HEAD + part; strip[1] = T_HEAD + 2 + part; }
  else if (left <= 2) { strip[0] = T_TAIL + 2 - left; strip[1] = T_TAIL + 4 - left; }
  else { strip[0] = T_BACK + (part & 1); strip[1] = T_BACK + 2 + (part & 1); }
  solid[c] = left == 1 ? 0 : id;
  ++part;
  if (!--left) {
    /* wider gaps as the river gets faster, never wider than a jump */
    water = 3 + (rnd() & 1);
    if (speed > 0x180) water += rnd() & 1;
    if (speed > 0x1E0) water += 1;
    if (speed > 0x240) water += rnd() & 1;
  }
}

/* --- drawing with the screen off --- */
static void at(u16 a) { PPU_ADDR = a >> 8; PPU_ADDR = a; }
static void row(u8 a, u8 b) {
  static u8 i;
  for (i = 0; i < 16; ++i) { PPU_DATA = a; PPU_DATA = b; }
}
static void text(u8 r, u8 c, const char* s) {
  at(0x2000 + ((u16)r << 5) + c);
  while (*s) PPU_DATA = letter[*s++ - 32];
}
static void number(u16 n) {
  PPU_DATA = letter['0' - 32 + n / 100 % 10];
  PPU_DATA = letter['0' - 32 + n / 10 % 10];
  PPU_DATA = letter['0' - 32 + n % 10];
}
static void screen(void) {
  static u8 t, r, c;
  static u16 base;
  mask = 0;
  wait();
  PPU_CTRL = 0x08;            /* no interrupts while drawing */
  PPU_STAT;
  at(0x3F00);
  for (c = 0; c < 32; ++c) PPU_DATA = palette[c];
  for (t = 0; t < 2; ++t) {
    base = t ? 0x2400 : 0x2000;
    at(base);
    for (r = 0; r < 30; ++r) {
      if (r < 6) row(T_FLAT0, T_FLAT0);
      else if (r == 6) row(T_DITHER, T_DITHER);
      else if (r < 8) row(T_FLAT1, T_FLAT1);
      else if (r == 8) row(T_DITHER2, T_DITHER2);
      else if (r == 9) row(T_FLAT2, T_FLAT2);
      else if (r < 11) row(T_FLAT1, T_FLAT1);
      else if (r < 15) row(T_FLAT1, T_FLAT1);
      else if (r == 15) row(T_EDGE, T_EDGE);
      else if (r == 16) row(T_FLAT2, T_FLAT2);
      else if (r == 17) row(T_BUSH, T_BUSH + 1);
      else if (r & 1) row(T_FLAT1, T_FLAT1);
      else { for (c = 0; c < 8; ++c) { PPU_DATA = T_WAVE; PPU_DATA = T_WAVE + 1; PPU_DATA = T_FLAT1; PPU_DATA = T_FLAT1; } }
    }
    /* colours: rows 0-9 evening sky, 10-15 trees, 16-29 bank and river */
    for (c = 0; c < 16; ++c) PPU_DATA = 0x00;
    for (c = 0; c < 8; ++c) PPU_DATA = 0x50;
    for (c = 0; c < 8; ++c) PPU_DATA = 0x55;
    for (c = 0; c < 32; ++c) PPU_DATA = 0xAA;
    /* four trees of different heights */
    for (c = 2; c < 32; c += 8) {
      static u8 top;
      top = (c & 8) ? 11 : 13;
      if (c == 18) top = 12;
      for (r = top; r < 16; ++r) {
        at(base + ((u16)r << 5) + c);
        if (r == top) { PPU_DATA = T_LEAF; PPU_DATA = T_LEAF + 1; }
        else if (r < 15) { PPU_DATA = T_TRUNK; PPU_DATA = T_TRUNK + 1; }
        else { PPU_DATA = T_TRUNKO; PPU_DATA = T_TRUNKO + 1; }
      }
      at(base + ((u16)(top + 1) << 5) + c - 1);
      PPU_DATA = T_LEAF; PPU_DATA = T_FLAT3; PPU_DATA = T_FLAT3; PPU_DATA = T_LEAF + 1;
    }
    for (c = 5; c < 32; c += 11) { at(base + 0x40 + ((u16)(c & 3) << 5) + c); PPU_DATA = T_STAR; }
  }
}
static void river(u8 bank) {
  static u8 c, i;
  edge = bank;
  water = 3;
  for (c = 0; c < 34; ++c) {
    column(c);
    for (i = 0; i < 4; ++i) {
      at((c & 32 ? 0x2400 : 0x2000) + ((u16)(RIVER + i) << 5) + (c & 31));
      PPU_DATA = strip[i];
    }
  }
}
static void show(void) {
  PPU_STAT;
  at(0);
  PPU_CTRL = 0x88;
  mask = 0x1E;
}

/* --- sprites --- */
static u8 slot;
static void sprite(u8 X, u8 Y, u8 t, u8 a) {
  OAM[slot] = Y; OAM[slot + 1] = t; OAM[slot + 2] = a; OAM[slot + 3] = X;
  slot += 4;
}
static void sprites(u8 hud) {
  static u8 i, t, top;
  slot = 0;
  if (dead < 8) {
    t = (!ground || !((x >> 3) & 1)) ? 1 : 7;
    top = (y >> 8) - 17;
    for (i = 0; i < 6; ++i) sprite(HERO + (i % 3 << 3), top + (i > 2 ? 8 : 0), t + i, 0);
  }
  if (dead) {
    t = dead > 30 ? 0 : dead;
    if (t) for (i = 0; i < 3; ++i) {
      sprite(HERO + 8 - t + (i << 1), SURFACE - (t < 14 ? t + t : 42 - t) + (i << 2), S_SPLASH, 2);
      sprite(HERO + 8 + t - (i << 1), SURFACE - (t < 14 ? t + t : 42 - t) + (i << 2), S_SPLASH, 2);
    }
  }
  if (hud) {
    static const u8 word[5] = { 10, 11, 12, 10, 13 };
    for (i = 0; i < 5; ++i) sprite(16 + (i << 3), 20, S_DIGIT + word[i], 1);
    sprite(64, 20, S_DIGIT + score / 100 % 10, 3);
    sprite(72, 20, S_DIGIT + score / 10 % 10, 3);
    sprite(80, 20, S_DIGIT + score % 10, 3);
  }
  for (i = 0; i < 9; ++i) sprite(196 + (i % 3 << 3), 44 + (i / 3 << 3), S_MOON + i, 1);
  while (slot) { OAM[slot] = 0xFF; slot += 4; }
}

/* --- sound --- */
static void music(void) {
  static u8 n;
  if (++beat < 9) return;
  beat = 0;
  n = tune[song & 31];
  if (n) { APU[4] = 0x82; APU[6] = notes[n]; APU[7] = 0x08 | (notes[n] >> 8); }
  if (!(song & 1)) { n = bass[(song >> 2) & 7]; APU[8] = 0x18; APU[10] = notes[n]; APU[11] = 0x08 | (notes[n] >> 8); }
  ++song;
}
static void blip(u8 duty, u8 sweep, u16 period) {
  APU[0] = duty; APU[1] = sweep; APU[2] = period; APU[3] = 0x08 | (period >> 8);
}

/* --- one crossing --- */
static u8 under(void) {
  static u8 a, b;
  a = (u8)((x + HERO + 4) >> 3) & 63;
  b = (u8)((x + HERO + 14) >> 3) & 63;
  return solid[a] ? solid[a] : solid[b];
}
static void play(void) {
  static u8 on, step;
  x = 0; fine = 0; speed = 0x140; score = 0; last = 255; id = 0; dead = 0; ground = 1; fall = 0; coyote = 0; shown = 34;
  y = (u16)SURFACE << 8;
  screen();
  river(22);
  scroll = table = 0;
  show();
  while (1) {
    readpad();
    if ((press & START) && !dead) {
      APU[0x15] = 0;
      do { wait(); readpad(); } while (!(press & START));
      APU[0x15] = 0x0F;
    }
    if (!dead) {
      step = fine;
      fine += (u8)speed;
      x += (speed >> 8) + (fine < step);
      if ((u8)((x >> 3) + 34) != shown) {
        static u8 c;
        c = shown & 63;
        ++shown;
        column(c);
        spot = (c & 32 ? 0x2400 : 0x2000) + (RIVER << 5) + (c & 31);
        new = 1;
      }
      on = under();
      if (ground) {
        if (on) coyote = 5;
        else if (coyote) --coyote;
        else ground = 0;
        if (on && on != last) {
          last = on;
          ++score;
          if (speed < 0x2A0) speed += 8;
          blip(0x84, 0x00, 200);
        }
      }
      if ((press & (A_KEY | B_KEY | UP)) && ground) {
        ground = 0; coyote = 0;
        fall = -0x430;
        blip(0x86, 0x9B, 420);
      }
      if (!ground) {
        /* letting go early makes a short hop */
        if (fall < -0x180 && !(pad & (A_KEY | B_KEY | UP))) fall = -0x180;
        fall += (fall < 0 && (pad & (A_KEY | B_KEY | UP))) ? 0x28 : 0x48;
        if (fall > 0x600) fall = 0x600;
        y += fall;
        if (fall > 0 && (u8)(y >> 8) >= SURFACE) {
          if (on && (u8)(y >> 8) < SURFACE + 9) { ground = 1; fall = 0; y = (u16)SURFACE << 8; }
          else if ((u8)(y >> 8) > SURFACE + 12) {
            dead = 1;
            APU[12] = 0x06; APU[14] = 0x09; APU[15] = 0x08;
            blip(0x87, 0x84, 300);
          }
        }
      }
      music();
    } else if (++dead > 75) break;
    scroll = x;
    table = (x >> 8) & 1;
    sprites(1);
    wait();
  }
  if (score > best) best = score;
}

void main(void) {
  static u8 over, blink;
  APU[0x15] = 0x0F;
  APU[8] = 0x80;
  over = 0;
  PPU_CTRL = 0x88;            /* from here on every picture is timed by the screen */
  while (1) {
    dead = over ? 80 : 0; ground = 1; x = 0; id = 0; last = 0;
    y = (u16)SURFACE << 8;
    screen();
    river(16);
    if (over) {
      text(2, 12, "SPLASH!");
      text(4, 11, "CROCS ");
      number(score);
      text(5, 11, "BEST  ");
      number(best);
    } else {
      text(3, 10, "SANG KANCIL");
      text(5, 8, "COUNT THE CROCS");
    }
    text(26, 8, "PRESS A TO JUMP");
    scroll = table = 0;
    show();
    pad = 0xFF;
    for (blink = 0;; ++blink) {
      readpad();
      seed += 7;
      if (!seed) seed = 1;
      if (press && blink > 20) break;
      if (blink == 255) blink = 100;
      sprites(0);
      wait();
    }
    if (!seed) seed = 1;
    song = beat = 0;
    play();
    over = 1;
  }
}
