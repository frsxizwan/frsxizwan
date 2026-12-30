; Start-up, and the work done while the screen is not being drawn: sprites, one new column of river, scrolling.
.export __STARTUP__ : absolute = 1
.import _main, copydata, zerobss
.importzp sp
.exportzp _ticks, _ready, _scroll, _table, _new, _spot, _strip, _mask

.segment "HEADER"
  .byte "NES", $1A, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0

.segment "ZEROPAGE"
_ticks:  .res 1
_ready:  .res 1
_scroll: .res 1
_table:  .res 1
_new:    .res 1
_spot:   .res 2
_strip:  .res 4
_mask:   .res 1

.segment "STARTUP"
reset:
  sei
  cld
  ldx #$40
  stx $4017
  ldx #$FF
  txs
  inx
  stx $2000
  stx $2001
  stx $4010
  bit $2002
: bit $2002
  bpl :-
  txa
: sta $00, x
  sta $0100, x
  sta $0200, x
  sta $0300, x
  sta $0400, x
  sta $0500, x
  sta $0600, x
  sta $0700, x
  inx
  bne :-
: bit $2002
  bpl :-
  jsr zerobss
  jsr copydata
  lda #$00
  sta sp
  lda #$08
  sta sp+1
  jmp _main

nmi:
  pha
  txa
  pha
  tya
  pha
  lda _ready
  beq done
  lda #0
  sta $2003
  lda #2
  sta $4014
  lda _new
  beq still
  lda #%10001100          ; write downwards
  sta $2000
  lda _spot+1
  sta $2006
  lda _spot
  sta $2006
  ldx #0
: lda _strip, x
  sta $2007
  inx
  cpx #4
  bne :-
  lda #0
  sta _new
still:
  bit $2002
  lda _scroll
  sta $2005
  lda #0
  sta $2005
  lda _table
  ora #%10001000
  sta $2000
  lda _mask
  sta $2001
  lda #0
  sta _ready
done:
  inc _ticks
  pla
  tay
  pla
  tax
  pla
irq:
  rti

.segment "VECTORS"
  .word nmi, reset, irq

.segment "CHARS"
  .incbin "chr.bin"
