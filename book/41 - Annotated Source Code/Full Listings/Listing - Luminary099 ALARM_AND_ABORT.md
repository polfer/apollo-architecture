---
title: Listing - Luminary099 ALARM_AND_ABORT
aliases:
  - Luminary099 ALARM_AND_ABORT.agc
tags:
  - apollo
  - agc
  - luminary099
  - alarms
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

# Listing - Luminary099 ALARM_AND_ABORT

**Navigation:** [[Annotated Source Code Index]] | [[Original Source Code Index]] | [[Alarm Handling - Overview]] | [[Alarm Handling - BAILOUT and POODOO]] | [[Luminary099 Source Index]]
**References:** [[REF-LUM-003]] | [[REF-AGC-002]]
**Raw Source File:** [ALARM_AND_ABORT.agc](../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) (256 lines, 5,317 bytes)

This line-preserving Markdown reading edition reproduces **100% of the 256 lines** of `ALARM_AND_ABORT.agc` in exact original sequence with 1-based source line numbers (`0001`–`0256`). Zero lines are omitted or reordered.

> [!NOTE]
> Proofed `virtualagc-Luminary099` edition (256 lines). Compare with [ALARM_AND_ABORT.agc](../../../reference/source/agc/Luminary099/ALARM_AND_ABORT.agc) (251 lines).


---

## Section 1: Lines 1–256 (Pages 1381–1385)

```agc
0001 | ### FILE="Main.annotation"
0002 | ## Copyright:	Public domain.
0003 | ## Filename:	ALARM_AND_ABORT.agc
0004 | ## Purpose: 	Part of the source code for Luminary 1A build 099.
0005 | ##		It is part of the source code for the Lunar Module's (LM)
0006 | ##		Apollo Guidance Computer (AGC), for Apollo 11.
0007 | ## Assembler:	yaYUL
0008 | ## Contact:	Ron Burkey <info@sandroid.org>.
0009 | ## Website:	www.ibiblio.org/apollo.
0010 | ## Pages:	1381-1385
0011 | ## Mod history: 2009-05-10 SN   (Sergio Navarro).  Started adapting
0012 | ##				from the Luminary131/ file of the same
0013 | ##				name, using Luminary099 page images.
0014 | ##		2009-06-05 RSB	Fixed a type.
0015 | ##		2011-01-06 JL	Fixed pseudo-label indentation.
0016 | ##		2016-12-13 RSB	GOTOP00H -> GOTOPOOH
0017 | ##		2016-12-18 RSB	Proofed text comments with octopus/ProoferComments
0018 | ##				and corrected the errors found.
0019 | ##		2021-05-30 ABS	OCT21103 -> OCT1103
0020 | ##
0021 | ## This source code has been transcribed or otherwise adapted from
0022 | ## digitized images of a hardcopy from the MIT Museum.  The digitization
0023 | ## was performed by Paul Fjeld, and arranged for by Deborah Douglas of
0024 | ## the Museum.  Many thanks to both.  The images (with suitable reduction
0025 | ## in storage size and consequent reduction in image quality as well) are
0026 | ## available online at www.ibiblio.org/apollo.  If for some reason you
0027 | ## find that the images are illegible, contact me at info@sandroid.org
0028 | ## about getting access to the (much) higher-quality images which Paul
0029 | ## actually created.
0030 | ##
0031 | ## Notations on the hardcopy document read, in part:
0032 | ##
0033 | ##	Assemble revision 001 of AGC program LMY99 by NASA 2021112-61
0034 | ##	16:27 JULY 14, 1969 
0035 | 
0036 | ## Page 1381
0037 | # THE FOLLOWING SUBROUTINE MAY BE CALLED TO DISPLAY A NON-ABORTIVE ALARM CONDITION.  IT MAY BE CALLED
0038 | # EITHER IN INTERRUPT OR UNDER EXECUTIVE CONTROL.
0039 | #
0040 | # CALLING SEQUENCE IS AS FOLLOWS:
0041 | #		TC	ALARM
0042 | #		OCT	AAANN		ALARM NO. NN IN GENERAL AREA AAA.
0043 | #					(RETURNS HERE)
0044 | 
0045 | 		BLOCK	02
0046 | 		SETLOC	FFTAG7
0047 | 		BANK
0048 | 
0049 | 		EBANK=	FAILREG
0050 | 
0051 | 		COUNT*	$$/ALARM
0052 | 
0053 | # ALARM TURNS ON THE PROGRAM ALARM LIGHT, BUT DOES NOT DISPLAY.
0054 | 
0055 | ALARM		INHINT
0056 | 
0057 | 		CA	Q
0058 | ALARM2		TS	ALMCADR
0059 | 		INDEX	Q
0060 | 		CA	0
0061 | BORTENT		TS	L
0062 | 
0063 | PRIOENT		CA	BBANK
0064 |  +1		EXTEND
0065 | 		ROR	SUPERBNK	# ADD SUPER BITS.
0066 | 		TS	ALMCADR +1
0067 | 
0068 | LARMENT		CA	Q		# STORE RETURN FOR ALARM
0069 | 		TS	ITEMP1
0070 | 
0071 | CHKFAIL1	CCS	FAILREG		# IS ANYTHING IN FAILREG
0072 | 		TCF	CHKFAIL2	# YES TRY NEXT REG
0073 | 		LXCH	FAILREG
0074 | 		TCF	PROGLARM	# TURN ALARM LIGHT ON FOR FIRST ALARM
0075 | 
0076 | CHKFAIL2	CCS	FAILREG +1
0077 | 		TCF	FAIL3
0078 | 		LXCH	FAILREG +1
0079 | 		TCF	MULTEXIT
0080 | 
0081 | FAIL3		CA	FAILREG +2
0082 | 		MASK	POSMAX
0083 | 		CCS	A
0084 | 		TCF	MULTFAIL
0085 | 		LXCH	FAILREG +2
0086 | 		TCF	MULTEXIT
0087 | 
0088 | ## Page 1382
0089 | 
0090 | PROGLARM	CS	DSPTAB +11D
0091 | 		MASK	OCT40400
0092 | 		ADS	DSPTAB +11D
0093 | 
0094 | 
0095 | MULTEXIT	XCH	ITEMP1		# OBTAIN RETURN ADDRESS IN A
0096 | 		RELINT
0097 | 		INDEX	A
0098 | 		TC	1
0099 | 
0100 | MULTFAIL	CA	L
0101 | 		AD	BIT15
0102 | 		TS	FAILREG +2
0103 | 
0104 | 		TCF	MULTEXIT
0105 | 
0106 | # PRIOLARM DISPLAYS V05N09 VIA PRIODSPR WITH 3 RETURNS TO THE USER FROM THE ASTRONAUT AT CALL LOC +1,+2,+3 AND
0107 | # AN IMMEDIATE RETURN TO THE USER AT CALL LOC +4.  EXAMPLE FOLLOWS,
0108 | #		CAF	OCTXX		ALARM CODE
0109 | #		TC	BANKCALL
0110 | #		CADR	PRIOLARM
0111 | #		...	...
0112 | #		...	...
0113 | #		...	...		ASTRONAUT RETURN
0114 | #		TC	PHASCHNG	IMMEDIATE RETURN TO USER.  RESTART
0115 | #		OCT	X.1		PHASE CHANGE FOR PRIO DISPLAY
0116 | 
0117 | 		BANK	10
0118 | 		SETLOC	DISPLAYS
0119 | 		BANK
0120 | 
0121 | 		COUNT*	$$/DSPLA
0122 | PRIOLARM	INHINT			# * * * KEEP IN DISPLAY ROUTINES BANK
0123 | 		TS	L		# SAVE ALARM CODE
0124 | 
0125 | 		CA	BUF2		# 2 CADR OF PRIOLARM USER
0126 | 		TS	ALMCADR
0127 | 		CA	BUF2 +1
0128 | 		TC	PRIOENT +1	# * LEAVE L ALONE
0129 | -2SEC		DEC	-200		# *** DONT MOVE
0130 | 		CAF	V05N09
0131 | 		TCF	PRIODSPR
0132 | 
0133 | 		BLOCK	02
0134 | 		SETLOC	FFTAG7
0135 | 		BANK
0136 | 
0137 | 		COUNT*	$$/ALARM
0138 | BAILOUT		INHINT
0139 | 		CA	Q
0140 | ## Page 1383
0141 | 		TS	ALMCADR
0142 | 
0143 | 		INDEX	Q
0144 | 		CAF	0
0145 | 		TC	BORTENT
0146 | OCT40400	OCT	40400
0147 | 
0148 | 		INHINT
0149 | WHIMPER		CA	TWO
0150 | 		AD	Z
0151 | 		TS	BRUPT
0152 | 		RESUME
0153 | 		TC	POSTJUMP	# RESUME SENDS CONTROL HERE
0154 | 		CADR	ENEMA
0155 | POODOO		INHINT
0156 | 		CA	Q
0157 | ABORT2		TS	ALMCADR
0158 | 		INDEX	Q
0159 | 		CAF	0
0160 | 		TC	BORTENT
0161 | OCT77770	OCT	77770		# DON'T MOVE
0162 | 
0163 | 		CAF	OCT35		# 4.35SPOT FOR GOPOODOO
0164 | 		TS	L
0165 | 		COM
0166 | 		DXCH	-PHASE4
0167 | GOPOODOO	INHINT
0168 | 		TC	BANKCALL	# RESET STATEFLG, REINTFLG, AND NODOFLAG.
0169 | 		CADR	FLAGS
0170 | 		CA	FLAGWRD7	# IS SERVICER CURRENTLY IN OPERATION?
0171 | 		MASK	V37FLBIT
0172 | 		CCS	A
0173 | 		TCF	STRTIDLE
0174 | 		TC	BANKCALL	# TERMINATE GRPS 1, 3, 5, AND 6
0175 | 		CADR	V37KLEAN
0176 | 		TC	BANKCALL	# TERMINATE GRPS 2, 4, 1, 3, 5, AND 6
0177 | 		CADR	MR.KLEAN	#	(I.E., GRP 4 LAST)
0178 | 		TCF	WHIMPER
0179 | STRTIDLE	CAF	BBSERVDL
0180 | 		TC	SUPERSW
0181 | 		TC	BANKCALL	# PUT SERVICER INTO ITS "GROUND" STATE
0182 | 		CADR	SERVIDLE	# AND PROCEED TO GOTOPOOH.
0183 | CCSHOLE		INHINT
0184 | 		CA	Q
0185 | 		TC	ABORT2
0186 | OCT1103		OCT	1103
0187 | CURTAINS	INHINT
0188 | 		CA	Q
0189 | 		TC	ALARM2
0190 | OCT217		OCT	00217
0191 | ## Page 1384
0192 | 		TC	ALMCADR		# RETURN TO USER
0193 | 
0194 | BAILOUT1	INHINT
0195 | 		DXCH	ALMCADR
0196 | 		CAF	ADR40400
0197 | BOTHABRT	TS	ITEMP1
0198 | 		INDEX	Q
0199 | 		CAF	0
0200 | 		TS	L
0201 | 		TCF	CHKFAIL1
0202 | POODOO1		INHINT
0203 | 		DXCH	ALMCADR
0204 | 		CAF	ADR77770
0205 | 		TCF	BOTHABRT
0206 | 
0207 | ALARM1		INHINT
0208 | 		DXCH	ALMCADR
0209 | ALMNCADR	INHINT
0210 | 		INDEX	Q
0211 | 		CA	0
0212 | 		TS	L
0213 | 		TCF	LARMENT
0214 | 
0215 | ADR77770	TCF	OCT77770
0216 | ADR40400	TCF	OCT40400
0217 | DOALARM		EQUALS	ENDOFJOB
0218 | 		EBANK=	DVCNTR
0219 | BBSERVDL	BBCON	SERVIDLE
0220 | 
0221 | # CALLING SEQUENCE FOR VARALARM
0222 | #		CAF	(ALARM)
0223 | #		TC	VARALARM
0224 | #
0225 | # VARALARM TURNS ON PROGRAM ALARM LIGHT BUT DOES NOT DISPLAY
0226 | 
0227 | VARALARM	INHINT
0228 | 
0229 | 		TS	L		# SAVE USERS ALARM CODE
0230 | 
0231 | 		CA	Q		# SAVE USERS Q
0232 | 		TS	ALMCADR
0233 | 
0234 | 		TC	PRIOENT
0235 | OCT14		OCT	14		# DONT MOVE
0236 | 
0237 | 		TC	ALMCADR		# RETURN TO USER
0238 | 
0239 | ABORT		EQUALS	WHIMPER
0240 | 		BANK	13
0241 | 		SETLOC	ABTFLGS
0242 | 		BANK
0243 | ## Page 1385
0244 | 		COUNT*	$$/ALARM
0245 | 
0246 | FLAGS		CS	STATEBIT
0247 | 		MASK	FLAGWRD3
0248 | 		TS	FLAGWRD3
0249 | 		CS	REINTBIT
0250 | 		MASK	FLGWRD10
0251 | 		TS	FLGWRD10
0252 | 		CS	NODOBIT
0253 | 		MASK	FLAGWRD2
0254 | 		TS	FLAGWRD2
0255 | 		TC	Q
0256 | 		
```
