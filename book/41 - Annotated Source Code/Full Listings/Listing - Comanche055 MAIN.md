---
title: Listing - Comanche055 MAIN
aliases:
  - Comanche055 MAIN.agc
  - Comanche055 Build Manifest
tags:
  - apollo
  - agc
  - comanche055
  - full-listing
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGC
  - PGNCS
  - Apollo-CM
status: verified
---

# Listing - Comanche055 MAIN

**Navigation:** [[Annotated Source Code Index]] | [[Original Source Code Index]] | [[Comanche055 Source Index]] | [[Transcription Notes and Discrepancies]]
**References:** [[REF-COM-001]] | [[REF-AGC-001]]
**Raw Source File:** [MAIN.agc](../../../reference/source/agc/virtualagc-Comanche055/MAIN.agc) (172 lines, 8,226 bytes)

This line-preserving Markdown reading edition reproduces **100% of the 172 lines** of `MAIN.agc` in exact original sequence with 1-based source line numbers (`0001`–`0172`). Zero lines are omitted or reordered.

> [!NOTE]
> Reproduces `virtualagc-Comanche055/MAIN.agc` (172 lines). Compare with the 2016 `chrislgarry/Apollo-11` mirror: [Comanche055/MAIN.agc](../../../reference/source/agc/Comanche055/MAIN.agc) (99 lines).


---

## Section 1: Lines 1–172 (Complete File)

```agc
0001 | ### FILE="Main.annotation"
0002 | # Copyright:	Public domain.
0003 | # Filename:	MAIN.agc
0004 | # Purpose:	Part of the source code for Colossus 2A, AKA Comanche 055.
0005 | #		It is part of the source code for the Command Module's (CM)
0006 | #		Apollo Guidance Computer (AGC) Apollo 11.
0007 | # Assembler:	yaYUL
0008 | # Contact:	Ron Burkey <info@sandroid.org>.
0009 | # Website:	www.ibiblio.org/apollo
0010 | # Mod history:	2009-05-05 RSB	Adapted from Colossus249/MAIN.agc.
0011 | #		2017-01-20 RSB	Changed GOTOP00H to GOTOPOOH in all *.agc
0012 | #				files.  There are probably more POO problems
0013 | #				but those are the only ones I fixed.
0014 | #
0015 | # This source code has been transcribed or otherwise adapted from digitized
0016 | # images of a hardcopy from the MIT Museum.  The digitization was performed
0017 | # by Paul Fjeld, and arranged for by Deborah Douglas of the Museum.  Many
0018 | # thanks to both.  The images (with suitable reduction in storage size and
0019 | # consequent reduction in image quality as well) are available online at
0020 | # www.ibiblio.org/apollo.  If for some reason you find that the images are
0021 | # illegible, contact me at info@sandroid.org about getting access to the 
0022 | # (much) higher-quality images which Paul actually created.
0023 | #
0024 | # Notations on the hardcopy document read, in part:
0025 | #
0026 | #	Assemble revision 055 of AGC program Comanche by NASA
0027 | #	2021113-051.  10:28 APR. 1, 1969  
0028 | #
0029 | #	This AGC program shall also be referred to as
0030 | #			Colossus 2A
0031 | #
0032 | # This file is a little different from the other Comanche055 files I'm providing, 
0033 | # in that it doesn't represent anything that appears directly in the original source.  
0034 | # What I (RSB) have done for organizational purposes is to split the huge monolithic
0035 | # source code into smaller, more manageable chunks--i.e., into individual source 
0036 | # files.  Those files are rejoined within this file as "includes".  It just makes
0037 | # it a little easier to work with.  The code chunks correspond to natural divisions
0038 | # into sub-programs.  In fact, these divisions are more-or-less specified by
0039 | # the source code itself.  Refer to the "SUBROUTINE CALLS" at the
0040 | # very beginning of the file ASSEMBLY_AND_OPERATION_INFORMATION.agc.
0041 | #
0042 | # It may be reasonably asked why tens of thousands of lines of source are joined by
0043 | # means of inclusion, rather than simply assembling the source files individually and
0044 | # then linking them to form the executable.  The answer is that the original 
0045 | # development team had no linker.  The builds were monolithic just like this.
0046 | # There was a big emphasis on reusability of the code in the original project, 
0047 | # apparently, but this reusability took the form of inserting your deck of 
0048 | # punch-cards at the appropriate position in somebody else's deck of punch-cards.
0049 | # (Actually, I think the card-decks were turned into tape libraries, and the modules
0050 | # were mixed-and-matched from the tape libraries, but the principle is the same.)
0051 | # So, indeed, the method of file-inclusion is a very fair representation of the 
0052 | # methods used in the original development ... with the improvement, of course,
0053 | # that you no longer have to worry about dropping the card deck.  On the other hand, 
0054 | # I wasn't there at the time, so I may have no idea what I'm talking about.
0055 | #
0056 | # Finally, note that the original Apollo AGC assembler (called "YUL") is no longer 
0057 | # available (as far as I can tell).  Actually, it had already been replaced by another
0058 | # assembler (called "GAP") by the time of Apollo 11, but GAP isn't available either.
0059 | # The replacement assembler yaYUL accepts a slightly different format for the source 
0060 | # code from what YUL or GAP accepted, so the source code has been targeted for 
0061 | # assembly with yaYUL.
0062 | 
0063 | # What follows is simply a bunch of file-includes for the individual code chunks.
0064 | # I've marked the page numbers to make proof-reading easier.  The page images also
0065 | # contain a lot of interesting tables (cross-referenced to page numbers) created by GAP, 
0066 | # but not duplicated by yaYUL, so it's still valuable even if the source-files
0067 | # listed below are in hand.
0068 | 
0069 | $CONTRACT_AND_APPROVALS.agc			        # p. 1						
0070 | $ASSEMBLY_AND_OPERATION_INFORMATION.agc		        # pp. 2-26
0071 | $TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc      # pp. 27-35
0072 | 
0073 | 						        # p. 36 contains no code.
0074 | # COMERASE
0075 | $ERASABLE_ASSIGNMENTS.agc			        # pp. 37-130
0076 | 
0077 | # COMAID
0078 | $INTERRUPT_LEAD_INS.agc				        # pp. 131-132
0079 | $T4RUPT_PROGRAM.agc				        # pp. 133-169
0080 | $DOWNLINK_LISTS.agc				        # pp. 170-180
0081 | $FRESH_START_AND_RESTART.agc			        # pp. 181-210
0082 | $RESTART_TABLES.agc				        # pp. 211-221
0083 | $SXTMARK.agc 					        # pp. 222-235
0084 | $EXTENDED_VERBS.agc				        # pp. 236-267
0085 | $PINBALL_NOUN_TABLES.agc			        # pp. 268-284
0086 | $CSM_GEOMETRY.agc				        # pp. 285-296
0087 | $IMU_COMPENSATION_PACKAGE.agc			        # pp. 297-306
0088 | $PINBALL_GAME__BUTTONS_AND_LIGHTS.agc		        # pp. 307-389
0089 | $R60,R62.agc					        # pp. 390-398
0090 | $ANGLFIND.agc					        # pp. 399-411
0091 | $GIMBAL_LOCK_AVOIDANCE.agc			        # pp. 412-413
0092 | $KALCMANU_STEERING.agc				        # pp. 414-419
0093 | $SYSTEM_TEST_STANDARD_LEAD_INS.agc		        # pp. 420-422
0094 | $IMU_CALIBRATION_AND_ALIGNMENT.agc		        # pp. 423-455
0095 | 
0096 | # COMEKISS
0097 | $GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc	# pp. 456-459
0098 | $P34-P35,_P74-P75.agc				        # pp. 460-504
0099 | $R31.agc					        # pp. 505-510
0100 | $P76.agc					        # pp. 511-513
0101 | $R30.agc					        # pp. 514-524
0102 | $STABLE_ORBIT_-_P38-P39.agc			        # pp. 525-532
0103 | 
0104 | # TROUBLE
0105 | $P11.agc					        # pp. 533-550
0106 | $TPI_SEARCH.agc					        # pp. 551-561
0107 | $P20-P25.agc					        # pp. 562-634
0108 | $P30,P37.agc					        # pp. 635-648
0109 | $P32-P33,_P72-P73.agc				        # pp. 649-683
0110 | $P40-P47.agc					        # pp. 684-736
0111 | $P51-P53.agc					        # pp. 737-784
0112 | $LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc	        # pp. 785-788
0113 | $P61-P67.agc					        # pp. 789-818
0114 | $SERVICER207.agc				        # pp. 819-836
0115 | $ENTRY_LEXICON.agc				        # pp. 837-843
0116 | $REENTRY_CONTROL.agc				        # pp. 844-882
0117 | $CM_BODY_ATTITUDE.agc				        # pp. 883-889
0118 | $P37,P70.agc					        # pp. 890-933
0119 | $S-BAND_ANTENNA_FOR_CM.agc			        # pp. 934-935
0120 | $LUNAR_LANDMARK_SELECTION_FOR_CM.agc		        # pp. 936
0121 | 
0122 | # TVCDAPS
0123 | $TVCINITIALIZE.agc				        # pp. 937-944
0124 | $TVCEXECUTIVE.agc				        # pp. 945-950
0125 | $TVCMASSPROP.agc				        # pp. 951-955
0126 | $TVCRESTARTS.agc				        # pp. 956-960
0127 | $TVCDAPS.agc					        # pp. 961-978
0128 | $TVCSTROKETEST.agc				        # pp. 979-983
0129 | $TVCROLLDAP.agc					        # pp. 984-998
0130 | $MYSUBS.agc					        # pp. 999-1001
0131 | $RCS-CSM_DIGITAL_AUTOPILOT.agc			        # pp. 1002-1024
0132 | $AUTOMATIC_MANEUVERS.agc			        # pp. 1025-1036
0133 | $RCS-CSM_DAP_EXECUTIVE_PROGRAMS.agc		        # pp. 1037-1038
0134 | $JET_SELECTION_LOGIC.agc			        # pp. 1039-1062
0135 | $CM_ENTRY_DIGITAL_AUTOPILOT.agc			        # pp. 1063-1092
0136 | 
0137 | # CHIEFTAN
0138 | $DOWN-TELEMETRY_PROGRAM.agc			        # pp. 1093-1102
0139 | $INTER-BANK_COMMUNICATION.agc			        # pp. 1103-1106
0140 | $INTERPRETER.agc				        # pp. 1107-1199
0141 | $FIXED-FIXED_CONSTANT_POOL.agc			        # pp. 1200-1204
0142 | $INTERPRETIVE_CONSTANTS.agc			        # pp. 1205-1206
0143 | $SINGLE_PRECISION_SUBROUTINES.agc		        # p.  1207
0144 | $EXECUTIVE.agc					        # pp. 1208-1220
0145 | $WAITLIST.agc					        # pp. 1221-1235
0146 | $LATITUDE_LONGITUDE_SUBROUTINES.agc		        # pp. 1236-1242
0147 | $PLANETARY_INERTIAL_ORIENTATION.agc		        # pp. 1243-1251
0148 | $MEASUREMENT_INCORPORATION.agc			        # pp. 1252-1261
0149 | $CONIC_SUBROUTINES.agc				        # pp. 1262-1308
0150 | $INTEGRATION_INITIALIZATION.agc			        # pp. 1309-1333
0151 | $ORBITAL_INTEGRATION.agc			        # pp. 1334-1354
0152 | $INFLIGHT_ALIGNMENT_ROUTINES.agc		        # pp. 1355-1364
0153 | $POWERED_FLIGHT_SUBROUTINES.agc			        # pp. 1365-1372
0154 | $TIME_OF_FREE_FALL.agc				        # pp. 1373-1388
0155 | $STAR_TABLES.agc				        # pp. 1389-1393
0156 | $AGC_BLOCK_TWO_SELF-CHECK.agc			        # pp. 1394-1403
0157 | $PHASE_TABLE_MAINTENANCE.agc			        # pp. 1404-1413
0158 | $RESTARTS_ROUTINE.agc				        # pp. 1414-1419
0159 | $IMU_MODE_SWITCHING_ROUTINES.agc		        # pp. 1420-1448
0160 | $KEYRUPT,_UPRUPT.agc				        # pp. 1449-1451
0161 | $DISPLAY_INTERFACE_ROUTINES.agc			        # pp. 1452-1484
0162 | $SERVICE_ROUTINES.agc				        # pp. 1485-1492
0163 | $ALARM_AND_ABORT.agc				        # pp. 1493-1496
0164 | $UPDATE_PROGRAM.agc				        # pp. 1497-1507
0165 | $RTB_OP_CODES.agc				        # pp. 1508-1516
0166 | 
0167 | 						        # pp. 1517-1751: GAP-generated tables.
0168 | 
0169 | 
0170 | 
0171 | 
0172 | 
```
