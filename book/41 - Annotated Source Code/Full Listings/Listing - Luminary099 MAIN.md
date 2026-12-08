---
title: Listing - Luminary099 MAIN
aliases:
  - Luminary099 MAIN.agc
  - Luminary099 Build Manifest
tags:
  - apollo
  - agc
  - luminary099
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

# Listing - Luminary099 MAIN

**Navigation:** [[Annotated Source Code Index]] | [[Original Source Code Index]] | [[Luminary099 Source Index]] | [[Transcription Notes and Discrepancies]]
**References:** [[REF-AGC-002]] | [[REF-SRC-001]]
**Raw Source File:** [MAIN.agc](../../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) (170 lines, 8,904 bytes)

This line-preserving Markdown reading edition reproduces **100% of the 170 lines** of `MAIN.agc` in exact original sequence with 1-based source line numbers (`0001`–`0170`). Zero lines are omitted or reordered.

> [!NOTE]
> This edition reproduces the cleanly assembling `virtualagc-Luminary099/MAIN.agc` (170 lines). For the 2016 `chrislgarry/Apollo-11` mirror (91 lines, containing two mismatched `$INCLUDE` filenames), see [Luminary099/MAIN.agc](../../../reference/source/agc/Luminary099/MAIN.agc) and [[Transcription Notes and Discrepancies]].


---

## Section 1: Lines 1–170 (Complete File)

```agc
0001 | ### FILE="Main.annotation"
0002 | # Copyright:	Public domain.
0003 | # Filename:	MAIN.agc
0004 | # Purpose:	The main source file for Luminary 1A, revision 099.
0005 | #		It is part of the source code for the Lunar Module's (LM)
0006 | #		Apollo Guidance Computer (AGC) for Apollo 11.
0007 | # Assembler:	yaYUL
0008 | # Contact:	Ron Burkey <info@sandroid.org>.
0009 | # Website:	www.ibiblio.org/apollo/index.html
0010 | # Mod history:	2009-05-05 RSB	Adapted from Luminary131/MAIN.agc.
0011 | #		2016-11-03 RSB	Removed duplicate page #1.
0012 | #		2017-01-28 RSB	Renamed STABLE_ORBIT.agc.
0013 | #		2017-08-17 RSB	The entire Luminary099 source code has
0014 | #				now had its comment-text proofed vs scans
0015 | #				of AP11ROPE.  Unlike my usual behavior,
0016 | #				I haven't made any notation of this fact in
0017 | #				individual source files, except for the handful
0018 | #				of files in which corrections were made. 
0019 | #
0020 | # The contents of the "Luminary099" files, in general, are
0021 | # transcribed from a digital images created from a hardcopy of the program
0022 | # residing at the MIT Museum.  Many thanks to Debbie Douglas of the Museum,
0023 | # and to Paul Fjeld (who made the images).
0024 | #
0025 | # Notations on this document read, in part:
0026 | #
0027 | #	ASSEMBLE REVISION 001 OF AGC PROGRAM LMY99 BY NASA 2021112-061
0028 | #	16:27 JULY 14,1969
0029 | #	[Note that this is the date the hardcopy was made, not the
0030 | #	date of the program revision or the assembly.]
0031 | #	...
0032 | #	THIS LGC PROGRAM IS INTENDED FOR USE IN THE LM DURING THE MANNED
0033 | #	LUNAR LANDING MISSION OR ANY SUBSET THEREOF.
0034 | #	...
0035 | #
0036 | # The page images themselves, as reduced in size (and consequently in
0037 | # quality) to be suitable for online presentation, are available at 
0038 | # http://www.ibiblio.org/apollo.  If you want to see the (much) higher
0039 | # quality digital images that Paul actually made, contact info@sandroi.org
0040 | # directly.
0041 | #
0042 | # This file is a little different from the other Luminary099 files I'm providing, 
0043 | # in that it doesn't represent anything that appears directly in the original source.  
0044 | # What I (RSB) have done for organizational purposes is to split the huge monolithic
0045 | # source code into smaller, more manageable chunks--i.e., into individual source 
0046 | # files.  Those files are rejoined within this file as "includes".  It just makes
0047 | # it a little easier to work with.  The code chunks correspond to natural divisions
0048 | # into sub-programs.  In fact, these divisions are more-or-less specified by
0049 | # the source code itself.  Refer to the "TABLE OF SUBROUTINE LOG SECTIONS" at the
0050 | # very beginning of the file ASSEMBLY_AND_OPERATION_INFORMATION.agc.
0051 | #
0052 | # It may be reasonably asked why tens of thousands of lines of source are joined by
0053 | # means of inclusion, rather than simply assembling the source files individually and
0054 | # then linking them to form the executable.  The answer is that the original 
0055 | # development team had no linker.  The builds were monolithic just like this.
0056 | # There was a big emphasis on reusability of the code in the original project, 
0057 | # apparently, but this reusability took the form of inserting your deck of 
0058 | # punch-cards at the appropriate position in somebody else's deck of punch-cards.
0059 | # (Actually, I believe a tape-library method was used to avoid having to continually
0060 | # reload the card decks, but that doesn't change the basic principle.)
0061 | # So, indeed, the method of file-inclusion is a very fair representation of the 
0062 | # methods used in the original development ... with the improvement, of course,
0063 | # that you no longer have to worry about dropping the card deck.  On the other hand, 
0064 | # I wasn't there at the time, so I may have no idea what I'm talking about.
0065 | #
0066 | # Finally, note that the original Apollo AGC assembler (called "YUL") is no longer 
0067 | # available (as far as I can tell).  In fact, it was replaced by another assembler
0068 | # ("GAP") even before Apollo 11, but GAP is no more available than is YUL.  The 
0069 | # replacement assembler yaYUL accepts a slightly different format for the source 
0070 | # code from what YUL or GAP accepted, so the source code has been targeted for 
0071 | # assembly with yaYUL.
0072 | 
0073 | # What follows is simply a bunch of file-includes for the individual code chunks.
0074 | # I've marked the page numbers to make proof-reading easier.  Besides, the digital
0075 | # images of the assembly listing contains a lot of interesting tables (cross-
0076 | # referenced to page numbers) created by GAP, but not duplicated by yaYUL, so it's
0077 | # still valuable even if the source-files listed below are at hand.
0078 | 
0079 | $ASSEMBLY_AND_OPERATION_INFORMATION.agc		        # pp. 1-27
0080 | $TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc	# pp. 28-37
0081 | $CONTROLLED_CONSTANTS.agc			        # pp. 38-53
0082 | $INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc	        # pp. 54-60
0083 | $FLAGWORD_ASSIGNMENTS.agc			        # pp. 61-88
0084 | 						        # p.  89 is a GAP-generated table.
0085 | $ERASABLE_ASSIGNMENTS.agc			        # pp. 90-152
0086 | $INTERRUPT_LEAD_INS.agc				        # pp. 153-154
0087 | $T4RUPT_PROGRAM.agc				        # pp. 155-189
0088 | $RCS_FAILURE_MONITOR.agc				# pp. 190-192
0089 | $DOWNLINK_LISTS.agc				        # pp. 193-205
0090 | $AGS_INITIALIZATION.agc				        # pp. 206-210
0091 | $FRESH_START_AND_RESTART.agc			        # pp. 211-237
0092 | $RESTART_TABLES.agc				        # pp. 238-243
0093 | $AOTMARK.agc					        # pp. 244-261
0094 | $EXTENDED_VERBS.agc				        # pp. 262-300
0095 | $PINBALL_NOUN_TABLES.agc			        # pp. 301-319
0096 | $LEM_GEOMETRY.agc				        # pp. 320-325
0097 | $IMU_COMPENSATION_PACKAGE.agc			        # pp. 326-337
0098 | $R63.agc					        # pp. 338-341
0099 | $ATTITUDE_MANEUVER_ROUTINE.agc			        # pp. 342-363
0100 | $GIMBAL_LOCK_AVOIDANCE.agc			        # p.  364
0101 | $KALCMANU_STEERING.agc				        # pp. 365-369
0102 | $SYSTEM_TEST_STANDARD_LEAD_INS.agc		        # pp. 370-372
0103 | $IMU_PERFORMANCE_TESTS_2.agc			        # pp. 373-381
0104 | $IMU_PERFORMANCE_TESTS_4.agc			        # pp. 382-389
0105 | $PINBALL_GAME__BUTTONS_AND_LIGHTS.agc		        # pp. 390-471
0106 | $R60,R62.agc					        # pp. 472-485
0107 | $S-BAND_ANTENNA_FOR_LM.agc			        # pp. 486-489
0108 | $RADAR_LEADIN_ROUTINES.agc			        # pp. 490-491
0109 | $P20-P25.agc					        # pp. 492-613
0110 | $P30,P37.agc					        # pp. 614-617
0111 | $P32-P35,_P72-P75.agc				        # pp. 618-650
0112 | $LAMBERT_AIMPOINT_GUIDANCE.agc			        # pp. 651-653
0113 | $GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc        # pp. 654-657
0114 | $P34-P35,_P74-P75.agc				        # pp. 658-702
0115 | $R31.agc					        # pp. 703-708
0116 | $P76.agc					        # pp. 709-711
0117 | $R30.agc					        # pp. 712-722
0118 | $STABLE_ORBIT_-_P38-P39.agc			        # pp. 723-730
0119 | $BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc	# pp. 731-751
0120 | $P40-P47.agc					        # pp. 752-784
0121 | $THE_LUNAR_LANDING.agc				        # pp. 785-792
0122 | $THROTTLE_CONTROL_ROUTINES.agc			        # pp. 793-797
0123 | $LUNAR_LANDING_GUIDANCE_EQUATIONS.agc		        # pp. 798-828
0124 | $P70-P71.agc					        # pp. 829-837
0125 | $P12.agc					        # pp. 838-842
0126 | $ASCENT_GUIDANCE.agc				        # pp. 843-856
0127 | $SERVICER.agc					        # pp. 857-897
0128 | $LANDING_ANALOG_DISPLAYS.agc			        # pp. 898-907
0129 | $FINDCDUW_-_GUIDAP_INTERFACE.agc			# pp. 908-925
0130 | $P51-P53.agc					        # pp. 926-983
0131 | $LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc	        # pp. 984-987
0132 | $DOWN-TELEMETRY_PROGRAM.agc			        # pp. 988-997
0133 | $INTER-BANK_COMMUNICATION.agc			        # pp. 998-1001
0134 | $INTERPRETER.agc				        # pp. 1002-1094
0135 | $FIXED-FIXED_CONSTANT_POOL.agc			        # pp. 1095-1099
0136 | $INTERPRETIVE_CONSTANTS.agc			        # pp. 1100-1101
0137 | $SINGLE_PRECISION_SUBROUTINES.agc		        # p.  1102
0138 | $EXECUTIVE.agc					        # pp. 1103-1116
0139 | $WAITLIST.agc					        # pp. 1117-1132
0140 | $LATITUDE_LONGITUDE_SUBROUTINES.agc		        # pp. 1133-1139
0141 | $PLANETARY_INERTIAL_ORIENTATION.agc		        # pp. 1140-1148
0142 | $MEASUREMENT_INCORPORATION.agc			        # pp. 1149-1158
0143 | $CONIC_SUBROUTINES.agc				        # pp. 1159-1204
0144 | $INTEGRATION_INITIALIZATION.agc			        # pp. 1205-1226
0145 | $ORBITAL_INTEGRATION.agc			        # pp. 1227-1248
0146 | $INFLIGHT_ALIGNMENT_ROUTINES.agc		        # pp. 1249-1258
0147 | $POWERED_FLIGHT_SUBROUTINES.agc			        # pp. 1259-1267
0148 | $TIME_OF_FREE_FALL.agc				        # pp. 1268-1283
0149 | $AGC_BLOCK_TWO_SELF-CHECK.agc			        # pp. 1284-1293
0150 | $PHASE_TABLE_MAINTENANCE.agc			        # pp. 1294-1302
0151 | $RESTARTS_ROUTINE.agc				        # pp. 1303-1308
0152 | $IMU_MODE_SWITCHING_ROUTINES.agc		        # pp. 1309-1337
0153 | $KEYRUPT,_UPRUPT.agc				        # pp. 1338-1340
0154 | $DISPLAY_INTERFACE_ROUTINES.agc			        # pp. 1341-1373
0155 | $SERVICE_ROUTINES.agc				        # pp. 1374-1380
0156 | $ALARM_AND_ABORT.agc				        # pp. 1381-1385
0157 | $UPDATE_PROGRAM.agc				        # pp. 1386-1396
0158 | $RTB_OP_CODES.agc				        # pp. 1397-1402
0159 | $T6-RUPT_PROGRAMS.agc				        # pp. 1403-1405
0160 | $DAP_INTERFACE_SUBROUTINES.agc			        # pp. 1406-1409
0161 | $DAPIDLER_PROGRAM.agc				        # pp. 1410-1420
0162 | $P-AXIS_RCS_AUTOPILOT.agc			        # pp. 1421-1441
0163 | $Q,R-AXES_RCS_AUTOPILOT.agc			        # pp. 1442-1459
0164 | $TJET_LAW.agc					        # pp. 1460-1469
0165 | $KALMAN_FILTER.agc				        # pp. 1470-1471
0166 | $TRIM_GIMBAL_CONTROL_SYSTEM.agc			        # pp. 1472-1484
0167 | $AOSTASK_AND_AOSJOB.agc				        # pp. 1485-1506
0168 | $SPS_BACK-UP_RCS_CONTROL.agc			        # pp. 1507-1510
0169 | 						        # pp. 1511-1743: GAP-generated tables.
0170 | 
```
