---
title: Listing - Luminary099 THE_LUNAR_LANDING
aliases:
  - Luminary099 THE_LUNAR_LANDING.agc
tags:
  - apollo
  - agc
  - luminary099
  - powered-descent
  - full-listing
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Listing - Luminary099 THE_LUNAR_LANDING

**Navigation:** [[Annotated Source Code Index]] | [[Original Source Code Index]] | [[Powered Descent - Overview]] | [[Landing Guidance - Overview]] | [[Luminary099 Source Index]]
**References:** [[REF-LUM-004]] | [[REF-AGC-002]]
**Raw Source File:** [THE_LUNAR_LANDING.agc](../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) (341 lines, 7,765 bytes)

This line-preserving Markdown reading edition reproduces **100% of the 341 lines** of `THE_LUNAR_LANDING.agc` in exact original sequence with 1-based source line numbers (`0001`–`0341`). Zero lines are omitted or reordered.

> [!NOTE]
> Proofed `virtualagc-Luminary099` edition (341 lines). Compare with [THE_LUNAR_LANDING.agc](../../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc) (335 lines).


---

## Section 1: Lines 1–277 (Pages 785–789)

```agc
0001 | ### FILE="Main.annotation"
0002 | ## Copyright:	Public domain.
0003 | ## Filename:	THE_LUNAR_LANDING.agc
0004 | ## Purpose: 	Part of the source code for Luminary 1A build 099.
0005 | ##		It is part of the source code for the Lunar Module's (LM)
0006 | ##		Apollo Guidance Computer (AGC), for Apollo 11.
0007 | ## Assembler:	yaYUL
0008 | ## Contact:	Hartmuth Gutsche<hgutsche@xplornet.com>.
0009 | ## Website:	www.ibiblio.org/apollo.
0010 | ## Pages:	785-792
0011 | ## Mod history:	2009-05-20 HG	Transcribed from page images.
0012 | ##		2016-12-13 RSB	GOTOP00H -> GOTOPOOH
0013 | ##		2016-12-16 RSB	Proofed text comments with octopus/ProoferComments
0014 | ##				and corrected the errors found.
0015 | ##		2017-03-13 RSB	Comment-text fixes noted in proofing Luminary 116.
0016 | ##		2017-03-16 RSB	Comment-text fixes identified in 5-way
0017 | ##				side-by-side diff of Luminary 69/99/116/131/210.
0018 | 
0019 | ## This source code has been transcribed or otherwise adapted from
0020 | ## digitized images of a hardcopy from the MIT Museum.  The digitization
0021 | ## was performed by Paul Fjeld, and arranged for by Deborah Douglas of
0022 | ## the Museum.  Many thanks to both.  The images (with suitable reduction
0023 | ## in storage size and consequent reduction in image quality as well) are
0024 | ## available online at www.ibiblio.org/apollo.  If for some reason you
0025 | ## find that the images are illegible, contact me at info@sandroid.org
0026 | ## about getting access to the (much) higher-quality images which Paul
0027 | ## actually created.
0028 | ##
0029 | ## Notations on the hardcopy document read, in part:
0030 | ##
0031 | ##	Assemble revision 001 of AGC program LMY99 by NASA 2021112-61
0032 | ##	16:27 JULY 14, 1969 
0033 | 
0034 | ## Page 785
0035 | 		BANK	32
0036 | 		SETLOC	F2DPS*32
0037 | 		BANK
0038 | 
0039 | 		EBANK=	E2DPS
0040 | 
0041 | #	****************************************
0042 | #	P63: THE LUNAR LANDING, BRAKING PHASE
0043 | #	****************************************
0044 | 
0045 | 		COUNT*	$$/P63
0046 | 
0047 | P63LM		TC	PHASCHNG
0048 | 		OCT	04024
0049 | 
0050 | 		TC	BANKCALL	# DO IMU STATUS CHECK ROUTINE R02
0051 | 		CADR	R02BOTH
0052 | 
0053 | 		CAF	P63ADRES	# INITIALIZE WHICH FOR BURNBABY
0054 | 		TS	WHICH
0055 | 
0056 | 		CAF	DPSTHRSH	# INITIALIZE DVMON
0057 | 		TS	DVTHRUSH
0058 | 		CAF	FOUR
0059 | 		TS	DVCNTR
0060 | 
0061 | 		CS	ONE		# INITIALIZE WCHPHASE AND FLPASSO
0062 | 		TS	WCHPHASE
0063 | 
0064 | 		CA	ZERO
0065 | 		TS	FLPASS0
0066 | 
0067 | 		CS	BIT14
0068 | 		EXTEND
0069 | 		WAND	CHAN12		# REMOVE TRACK-ENABLE DISCRETE.
0070 | 
0071 | FLAGORGY	TC	INTPRET		# DIONYSIAN FLAG WAVING
0072 | 		CLEAR	CLEAR
0073 | 			NOTHROTL
0074 | 			REDFLAG
0075 | 		CLEAR	SET
0076 | 			LRBYPASS
0077 | 			MUNFLAG
0078 | 		CLEAR	CLEAR
0079 | 			P25FLAG		# TERMINATE P25 IF IT IS RUNNING.
0080 | 			RNDVZFLG	# TERMINATE P20 IF IT IS RUNNING
0081 | 
0082 | 					# ****************************************
0083 | 
0084 | IGNALG		SETPD	VLOAD		# FIRST SET UP INPUTS FOR RP-TO-R:-
0085 | ## Page 786
0086 | 			0		# 	AT 0D LANDING SITE IN MOON FIXED FRAME
0087 | 			RLS		#	AT 6D ESTIMATED TIME OF LANDING
0088 | 		PDDL	PUSH		#	MPAC NON-ZERO TO INDICATE LUNAR CASE
0089 | 			TLAND
0090 | 		STCALL	TPIP		# ALSO SET TPIP FOR FIRST GUIDANCE PASS
0091 | 			RP-TO-R
0092 | 		VSL4	MXV
0093 | 			REFSMMAT
0094 | 		STCALL	LAND
0095 | 			GUIDINIT	# GUIDINIT INITIALIZES WM AND /LAND/
0096 | 		DLOAD	DSU
0097 | 			TLAND
0098 | 			GUIDDURN
0099 | 		STCALL	TDEC1		# INTEGRATE STATE FORWARD TO THAT TIME
0100 | 			LEMPREC
0101 | 		SSP	VLOAD
0102 | 			NIGNLOOP
0103 | 			40D
0104 | 			UNITX
0105 | 		STOVL	CG
0106 | 			UNITY
0107 | 		STOVL	CG +6
0108 | 			UNITZ
0109 | 		STODL	CG +14
0110 | 			99999CON
0111 | 		STOVL	DELTAH		# INITIALIZE DELTAH FOR V16N68 DISPLAY
0112 | 			ZEROVECS
0113 | 		STODL	UNFC/2		# INITIALIZE TRIM VELOCITY CORRECTION TERM
0114 | 			HI6ZEROS
0115 | 		STORE	TTF/8
0116 | 
0117 | IGNALOOP	DLOAD
0118 | 			TAT
0119 | 		STOVL	PIPTIME1
0120 | 			RATT1
0121 | 		VSL4	MXV
0122 | 			REFSMMAT
0123 | 		STCALL	R
0124 | 			MUNGRAV
0125 | 		STCALL	GDT/2
0126 | 			?GUIDSUB	# WHICH DELIVERS N PASSES OF GUIDANCE
0127 | 
0128 | # DDUMCALC IS PROGRAMMED AS FOLLOWS:-
0129 | #                                         2                                           -
0130 | #              (RIGNZ - RGU )/16 + 16(RGU  )KIGNY/B8 + (RGU - RIGNX)KIGNX/B4 + (ABVAL(VGU) - VIGN)KIGNV/B4
0131 | #                          2             1                 0
0132 | #	DDUM = -------------------------------------------------------------------------------------------
0133 | #                                                10
0134 | #                                               2   (VGU - 16 VGU KIGNX/B4)
0135 | ## Page 787
0136 | #                                                       2        0
0137 | # THE NUMERATOR IS SCALED IN METERS AT 2(28).  THE DENOMINATOR IS A VELOCITY IN UNITS OF 2(10) M/CS.
0138 | # THE QUOTIENT IS THUS A TIME IN UNITS OF 2(18) CENTISECONDS.  THE FINAL SHIFT RESCALES TO UNITS OF 2(28) CS.
0139 | # THERE IS NO DAMPING FACTOR.  THE CONSTANTS KIGNX/B4, KIGNY/B8 AND KIGNV/B4 ARE ALL NEGATIVE IN SIGN.
0140 | 
0141 | DDUMCALC	TS	NIGNLOOP
0142 | 		TC	INTPRET
0143 | 		DLOAD	DMPR		# FORM DENOMINATOR FIRST
0144 | 			VGU
0145 | 			KIGNX/B4
0146 | 		SL4R	BDSU
0147 | 			VGU +4
0148 | 		PDDL	DSU
0149 | 			RIGNZ
0150 | 			RGU +4
0151 | 		SR4R	PDDL
0152 | 			RGU +2
0153 | 		DSQ	DMPR
0154 | 			KIGNY/B8
0155 | 		SL4R	PDDL
0156 | 			RGU
0157 | 		DSU	DMPR
0158 | 			RIGNX
0159 | 			KIGNX/B4
0160 | 		PDVL	ABVAL
0161 | 			VGU
0162 | 		DSU	DMPR
0163 | 			VIGN
0164 | 			KIGNV/B4
0165 | 		DAD	DAD
0166 | 		DAD	DDV
0167 | 		SRR
0168 | 			10D
0169 | 
0170 | 		PUSH	DAD
0171 | 			PIPTIME1
0172 | 		STODL	TDEC1		# STORE NEW GUESS FOR NEXT INTEGRATION
0173 | 		ABS	DSU
0174 | 			DDUMCRIT
0175 | 		BMN	CALL
0176 | 			DDUMGOOD
0177 | 			INTSTALL
0178 | 		SET	SET
0179 | 			INTYPFLG
0180 | 			MOONFLAG
0181 | 		DLOAD
0182 | 			PIPTIME1
0183 | 		STOVL	TET		# HOPEFULLY ?GUIDSUB DID NOT
0184 | 			RATT1		#	CLOBBER RATT1 AND VATT1
0185 | ## Page 788
0186 | 		STOVL	RCV
0187 | 			VATT1
0188 | 		STCALL	VCV
0189 | 			INTEGRVS
0190 | 		GOTO
0191 | 			IGNALOOP
0192 | 
0193 | DDUMGOOD	SLOAD	SR
0194 | 			ZOOMTIME
0195 | 			14D
0196 | 		BDSU
0197 | 			TDEC1
0198 | 		STOVL	TIG		# COMPUTE DISTANCE LANDING SITE WILL BE
0199 | 			V		#	OUT OF LM'S ORBITAL PLANE AT IGNITION:
0200 | 		VXV	UNIT		#	SIGN IS + IF LANDING SITE IS TO THE
0201 | 			R		#	RIGHT, NORTH; - IF TO THE LEFT, SOUTH.
0202 | 		DOT	SL1
0203 | 			LAND
0204 | R60INIT		STOVL	OUTOFPLN	# INITIALIZATION FOR CALCMANU
0205 | 			UNFC/2
0206 | 		STORE	R60VSAVE	# STORE UNFC/2 TEMPORARILY IN R60SAVE
0207 | 		EXIT
0208 | 					# ****************************************
0209 | 
0210 | IGNALGRT	TC	PHASCHNG	# PREVENT REPEATING IGNALG
0211 | 		OCT	04024
0212 | 
0213 | ASTNCLOK	CS	ASTNDEX
0214 | 		TC	BANKCALL
0215 | 		CADR	STCLOK2
0216 | 		TCF	ENDOFJOB	# RETURN IN NEW JOB AND IN EBANK FIVE
0217 | 
0218 | ASTNRET		TC	INTPRET
0219 | 		SSP	RTB		# GO PICK UP DISPLAY AT END OF R51:
0220 | 			QMAJ		#	"PROCEED" WILL DO A FINE ALIGNMENT
0221 | 		FCADR	P63SPOT2	#	"ENTER" WILL RETURN TO P63SPOT2
0222 | 			R51P63
0223 | P63SPOT2	VLOAD	UNIT		# INITIALIZE KALCMANU FOR BURN ATTITUDE
0224 | 			R60VSAVE
0225 | 		STOVL	POINTVSM
0226 | 			UNITX
0227 | 		STORE	SCAXIS
0228 | 		EXIT
0229 | 
0230 | 		CAF	EBANK7
0231 | 		TS	EBANK
0232 | 
0233 | 		INHINT
0234 | 		TC	IBNKCALL
0235 | 		CADR	PFLITEDB
0236 | ## Page 789
0237 | 		RELINT
0238 | 
0239 | 		TC	BANKCALL
0240 | 		CADR	R60LEM
0241 | 
0242 | 		TC	PHASCHNG	# PREVENT RECALLING R60
0243 | 		OCT	04024
0244 | 
0245 | P63SPOT3	CA	BIT6		# IS THE LR ANTENNA IN POSITION 1 YET
0246 | 		EXTEND
0247 | 		RAND	CHAN33
0248 | 		EXTEND
0249 | 		BZF	P63SPOT4	# BRANCH IF ANTENNA ALREADY IN POSITION 1
0250 | 
0251 | 		CAF	CODE500		# ASTRONAUT:	PLEASE CRANK THE
0252 | 		TC	BANKCALL	#		SILLY THING AROUND
0253 | 		CADR	GOPERF1
0254 | 		TCF	GOTOPOOH	# TERMINATE
0255 | 		TCF	P63SPOT3	# PROCEED	SEE IF HE'S LYING
0256 | 
0257 | P63SPOT4	TC	BANKCALL	# ENTER		INITIALIZE LANDING RADAR
0258 | 		CADR	SETPOS1
0259 | 
0260 | 		TC	POSTJUMP	# OFF TO SEE THE WIZARD ...
0261 | 		CADR	BURNBABY
0262 | 
0263 | #       ----------------------------------------
0264 | 
0265 | # CONSTANTS FOR P63LM AND IGNALG
0266 | 
0267 | P63ADRES	GENADR	P63TABLE
0268 | 
0269 | ASTNDEX		=	MD1		# OCT 25; INDEX FOR CLOKTASK
0270 | 
0271 | CODE500		OCT	00500
0272 | 
0273 | 99999CON	2DEC	30479.7 B-24
0274 | 
0275 | GUIDDURN	2DEC	+66440		# GUIDDURN +6.64400314 E+2
0276 | DDUMCRIT	2DEC	+8 B-28		# CRITERION FOR IGNALG CONVERGENCE
0277 | 
```
## Section 2: Lines 278–341 (Pages 790–792)

```agc
0278 | ## Page 790
0279 | #       ----------------------------------------
0280 | 
0281 | ## Page 791
0282 | #	****************************************
0283 | #	P68: LANDING CONFIRMATION
0284 | #	****************************************
0285 | 
0286 | 		BANK	31
0287 | 		SETLOC	F2DPS*31
0288 | 		BANK
0289 | 
0290 | 		COUNT*	$$/P6567
0291 | 
0292 | LANDJUNK	TC	PHASCHNG
0293 | 		OCT	04024
0294 | 
0295 | 		INHINT
0296 | 		TC	BANKCALL	# ZERO ATTITUDE ERROR
0297 | 		CADR	ZATTEROR
0298 | 
0299 | 		TC	BANKCALL	# SET 5 DEGREE DEADBAND
0300 | 		CADR	SETMAXDB	
0301 | 					
0302 | 		TC	INTPRET		# TO INTERPRETIVE AS TIME IS NOT CRITICAL
0303 | 		SET	CLEAR
0304 | 			SURFFLAG
0305 | 			LETABORT
0306 | 		SET	VLOAD
0307 | 			APSFLAG
0308 | 			RN
0309 | 		STODL	ALPHAV
0310 | 			PIPTIME
0311 | 		SET	CALL
0312 | 			LUNAFLAG
0313 | 			LAT-LONG
0314 | 		SETPD	VLOAD		# COMPUTE RLS AND STORE IT AWAY
0315 | 			0
0316 | 			RN
0317 | 		VSL2	PDDL
0318 | 			PIPTIME
0319 | 		PUSH	CALL
0320 | 			R-TO-RP
0321 | 		STORE	RLS
0322 | 		EXIT
0323 | 		CAF	V06N43*		# ASTRONAUT:  NOW LOOK WHERE YOU ENDED UP
0324 | 		TC	BANKCALL
0325 | 		CADR	GOFLASH
0326 | 		TCF	GOTOPOOH	# TERMINATE
0327 | 		TCF	+2		# PROCEED
0328 | 		TCF	-5		# RECYCLE
0329 | 
0330 | 		TC	INTPRET
0331 | ## Page 792
0332 | 		VLOAD			# INITIALIZE GSAV AND (USING REFMF)
0333 | 			UNITX		# YNBSAV, ZNBSAV AND ATTFLAG FOR P57
0334 | 		STCALL	GSAV
0335 | 			REFMF
0336 | 		EXIT
0337 | 
0338 | 		TCF	GOTOPOOH	# ASTRONAUT:  PLEASE SELECT P57
0339 | 
0340 | V06N43*		VN	0643
0341 | 
```
