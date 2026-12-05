---
title: TVC Rocket
summary: Finless thrust-vector-controlled rocket with a custom flight computer.
cover: ../../assets/media/tvc-cover-flight4-liftoff.jpg
coverAlt: The TVC rocket lifting off its launch pad as the tower arm swings clear, with exhaust smoke spreading across the ground
startDate: 2026
endDate: 2026
# Show first in the Projects list and dropdown
order: 1
---

<!-- DRAFT: all text on this page is a stand-in for Trevor to rewrite. -->

<nav class="jump-to" aria-label="On this page">
<span>Jump to:</span>
<a href="#current-design">Current Design</a>
<a href="#flight-computer">Flight Computer</a>
<a href="#development">Development</a>
<a href="#flight-1">Flight Tests</a>
<a href="#whats-next">What's Next</a>
<a href="#media-gallery">Media Gallery</a>
</nav>

## Overview

<div class="media-row narrow-first">
<div>
<video src="/media/tvc-flight4-padcam.mp4" poster="/media/tvc-flight4-padcam.jpg" width="720" height="1280" controls playsinline preload="metadata" aria-label="Pad camera view of the TVC rocket launching from its tower"></video>

<p class="caption"><em>Flight 4 liftoff, pad camera view</em></p>

</div>
<div>

A thrust-vector-controlled (TVC) rocket maintains stability by gimbaling its motor 
instead of relying on fins. Having no fins means this vehicle is aerodynamically unstable and depends entirely on its flight
computer to stay upright, measuring its orientation 200 times per second and gimbaling the motor to
correct any attitude error.

I started this project in the summer of 2026. My professional work is in structural analysis and I wanted
to dive into some uncharted engineering territory. When I began, I had no background in embedded software, 
control systems, or PCB design; the flight computer, its firmware, the control loop, and the launch pad were all
learned and built along the way.

In four test flights so far, the rocket has progressed from a prototype launched off a hobby rail to
a refined vehicle flying from a fully automated [launch pad](/projects/launch-pad) with remote
ignition and retracting tower arms. This page starts with the current design, and the [Development](#development) section below follows
that progression. Work is ongoing, focused on solving a vibration problem,
tuning the controller, and redesigning the parachute ejection system.

</div>
</div>

## Current Design

<div class="media-row">
<div>

- **Microcontroller:** STM32F411CEU6 programmed in C
- **Sensors:** ISM330DHCX 6-axis IMU (±8 g, ±1000 °/s) and BME280 barometer
- **Data Logging:** 16 MB SPI flash recording the full vehicle state every control cycle
- **Attitude Estimation:** Quaternion-based Mahony filter
- **Altitude Estimation:** 3-state Kalman filter (altitude, vertical velocity, accelerometer bias)
  fusing IMU and barometer data
- **Control:** PD attitude controller driving a two-axis servo gimbal with ±6° of travel
- **TVC Mount:** BPS.space design (purchased CAD files [here](https://bps.space/products/thrust-vector-control)), driven by
two SG90 servos
- **Flight Logic:** State machine that detects launch, burnout, and apogee, with a backup ejection
  timer
- **Flight Simulation Software:** OpenRocket
- **Recovery:** Moving to pyrotechnic parachute ejection, fired from the new flight computer's pyro
  channels (the original spring-loaded system is covered [below](#spring-loaded-recovery-system))
- **Post-Flight Tools:** Python decoder that turns binary flash logs into plots and a 3D attitude
  replay
- **Flight Software:** Source code on [GitHub](https://github.com/BlazingPlanet/TVC-Flight-Software)

</div>
<div>

![CAD model of the TVC rocket on its launch pad, held by the tower arm](../../assets/media/TVC_Launch_PAD_CAD.PNG)

</div>
</div>

The airframe combines off-the-shelf 74mm tubing with 3D-printed internals: the flight computer sled,
recovery system, and nose cone were all designed and printed in-house.

![Exploded CAD view of the rocket, labeled from left to right: lower body tube, coupler, flight computer mount, recovery system, and nose cone](../../assets/media/tvc-rocket-cad-exploded-labeled.png)

<p class="caption"><em>Exploded view of the rocket (TVC mount, servos, and springs not shown)</em></p>

### Flight Computer

The current flight computer is a custom PCB, designed in KiCad and currently being manufactured by
JLCPCB. It replaces the perfboard builds covered under Development and will be mounted on rubber
isolators to keep vibration out of the IMU.

<div class="model-3d">
<model-viewer src="/media/tvc-fc-pcb-3d.glb" alt="Interactive 3D model of the custom flight computer PCB" camera-controls touch-action="pan-y" auto-rotate auto-rotate-delay="1000" rotation-per-second="20deg" shadow-intensity="0.7" exposure="1.1" field-of-view="18deg" camera-target="0m 0.004m 0m" camera-orbit="30deg 60deg 0.22m" data-phone-orbit="30deg 60deg 0.28m" loading="lazy" interaction-prompt="none">
<button slot="hotspot-mcu" class="hotspot" data-position="-0.0141 0.0053 -0.0016" data-normal="0 1 0" data-visibility-attribute="visible" data-label="STM32 microcontroller" aria-label="STM32 microcontroller"></button>
<button slot="hotspot-imu" class="hotspot" data-position="0.0036 0.0024 0.0115" data-normal="0 1 0" data-visibility-attribute="visible" data-label="IMU" aria-label="IMU"></button>
<button slot="hotspot-baro" class="hotspot" data-position="0.0090 0.0024 -0.0013" data-normal="0 1 0" data-visibility-attribute="visible" data-label="Barometer" aria-label="Barometer"></button>
<button slot="hotspot-flash" class="hotspot" data-position="0.0164 0.0038 -0.0124" data-normal="0 1 0" data-visibility-attribute="visible" data-label="Flash Memory" aria-label="Flash Memory"></button>
<button slot="hotspot-terminals" class="hotspot" data-position="0.0035 0.0095 -0.0368" data-normal="0 1 0" data-visibility-attribute="visible" data-label="Pyro channel terminals" aria-label="Pyro channel terminals"></button>
</model-viewer>
</div>

<p class="caption"><em>Interactive 3D model: drag to rotate, click then scroll to zoom (pinch on phones)</em></p>

## Development

Development so far, in order: two perfboard flight computers, the original spring-loaded recovery
system, and four test flights.

### Flight Computer V1

<div class="media-row two-media">
<div>

![Front of flight computer V1: perfboard with the microcontroller and sensor boards, mounted in a 3D-printed sled](../../assets/media/tvc-fc-v1-front-cutout.webp)

<p class="caption"><em>Front</em></p>

</div>
<div>

![Back of flight computer V1 in its 3D-printed sled](../../assets/media/tvc-fc-v1-back-cutout.webp)

<p class="caption"><em>Back</em></p>

</div>
<div>

The first flight computer was built on an Adafruit Perma-Proto board, with every component
hand-soldered and wired. It carries the STM32 microcontroller, IMU, barometer, and flash
memory, mounted in a 3D-printed sled. V1 flew on flights 1 and 2. Vibration was corrupting the
gyroscope readings on both flights, but it wasn't suspected until the flight 2 data was reviewed:
the pitch-over on flight 1 had been attributed to the crooked, poorly supported launch rail it flew
from.

</div>
</div>

### Flight Computer V2

<div class="media-row two-media">
<div>

![Front of flight computer V2 in a taller 3D-printed sled](../../assets/media/tvc-fc-v2-front-cutout.webp)

<p class="caption"><em>Front</em></p>

</div>
<div>

![Back of flight computer V2 in its 3D-printed sled](../../assets/media/tvc-fc-v2-back-cutout.webp)

<p class="caption"><em>Back</em></p>

</div>
<div>

V2 kept the same Perma-Proto board but moved it to a redesigned mount aimed at reducing vibration.
Vertical webs between the top and bottom of the sled stiffen the structure, and a third attachment
point through the middle of the board adds support where V1 had none. V2 flew on flights 3 and 4.
The vibration problem mostly persisted, which is driving the move to a custom PCB with rubber isolation
mounts.

</div>
</div>

### Spring-Loaded Recovery System

<div class="media-row">
<div>

![CAD of the spring-loaded recovery system, labeled: spring attachment points, guide rails, pusher cup holding the parachute, latch, servo mount, and servo](../../assets/media/tvc-recovery-cad-labeled-v3.png)

<p class="caption"><em>Recovery system (springs not shown)</em></p>

</div>
<div>

The first iteration of the recovery system was spring-loaded. Springs stretched between the upper
attachment points and the pusher cup pull the cup forward along the guide rails, pushing the nose
cone off and drawing the parachute out behind it. Until apogee, a latch hooked onto a catch at the
bottom of the pusher cup holds everything closed; at apogee, the servo swings into the latch's hook
arm and releases it.

The system deployed the parachute on flights 1 and 3. On flight 2, a poorly packed parachute
combined with the low apogee left it no time to unfurl. On flight 4, the parachute never deployed even though the flight
log shows the servo actuated, so the release mechanism most likely jammed. That reliability problem
is why the next version moves to pyrotechnic ejection.

</div>
</div>

### Flight 1

<div class="media-row narrow-first">
<div>
<video src="/media/tvc-flight1.mp4" poster="/media/tvc-flight1.jpg" width="720" height="1280" controls playsinline preload="metadata" aria-label="Flight 1 of the TVC rocket"></video>
</div>
<div>

The first flight, with flight computer V1 on board, came before the launch pad existed. The
rocket was ignited manually with a handheld launch controller and flew from a commercial
off-the-shelf (COTS) launch rail. The rail was poorly supported and leaned, so the rocket began
its flight already pitched over.

The rocket maneuvered wildly during the burn, and the tilted rail was the obvious suspect. That
explanation was plausible enough that the vibration clearly visible in the gyroscope data went
unnoticed until flight 2.

</div>
</div>

### Flight 2

<div class="media-row two-media">
<div>
<video src="/media/tvc-flight2.mp4" poster="/media/tvc-flight2.jpg" width="720" height="1280" controls playsinline preload="metadata" aria-label="Flight 2 of the TVC rocket at Lucerne Dry Lake"></video>
</div>
<div>

![Trevor preparing the rocket on its pad on a dry lakebed](../../assets/media/tvc-lucerne-pad-prep.jpg)

<p class="caption"><em>Prepping for flight 2</em></p>

</div>
<div>

The first flight from the automated launch pad. Almost immediately after liftoff, the rocket
pitched over to nearly 90 degrees, recovered, and then continued nearly horizontal. The parachute
deployment sequence fired, but the push was too weak: the parachute never fully cleared the pusher
cup, and the rocket didn't have enough altitude left for it to unfurl.

</div>
</div>

The flight log revealed two problems. First, the flight computer entered the COAST state about
0.6 seconds before the motor actually burned out, which locked the gimbal at its trim position and
ended corrections early. The burnout-detection thresholds were too easy to trip, and a firmware
update tightening them fixed the problem for later flights. 

Second, and more fundamental, vibration was corrupting V1's gyroscope readings. The body angular
rates in the detail plot below are jagged and noisy throughout the boost phase instead of smooth.
The noise appears just before the BOOST state begins, at motor ignition, which points to the
motor's vibration as the source. This matters most during the burn: the accelerometer then measures
the motor's thrust on top of gravity, so it can no longer tell the flight computer which way is
down. The flight computer stops trusting it (the NO_TRUST flag) and estimates attitude by
integrating the gyroscope alone, with nothing to correct any errors that build up. On a clean
signal that is fine: bench testing measured only about 0.45° of gyro drift over the full 3.45 s
burn. Vibration-corrupted readings are another matter. As a result,
the logged tilt peaks at only about 30°
early in the flight, while the video shows the rocket pitching over to nearly 90°. The flight
computer was severely underreporting how far the rocket had actually tipped. During the boost
phase, the commanded gimbal deflection also sat at its ±6° limit about 80% of the time on both axes
(the SAT flags). The rocket peaked at about 60 m.

<div class="plot">
<a href="/media/tvc-flight2-plots-overview.png" target="_blank" rel="noopener"><img src="/media/tvc-flight2-plots-overview.png" alt="Flight 2 overview plots: altitude, vertical velocity, vertical acceleration, angle from vertical, attitude error, and commanded gimbal deflection versus time" width="1980" height="1710" loading="lazy" decoding="async"></a>
<p class="caption"><em>Flight 2 overview, from liftoff through the start of descent. Click to enlarge.</em></p>
</div>

<div class="plot">
<a href="/media/tvc-flight2-plots-detail.png" target="_blank" rel="noopener"><img src="/media/tvc-flight2-plots-detail.png" alt="Flight 2 detail plots: body angular rates, raw accelerometer, servo pulse widths, and log flags versus time" width="1980" height="1980" loading="lazy" decoding="async"></a>
<p class="caption"><em>Flight 2 detail: body rates, raw accelerometer, servo commands, and log flags. Click to enlarge.</em></p>
</div>

### Flight 3

<div class="media-row narrow-first">
<div>
<video src="/media/tvc-flight3-tracking.mp4" poster="/media/tvc-flight3-tracking.jpg" width="720" height="1280" controls playsinline preload="metadata" aria-label="Flight 3 of the TVC rocket"></video>
</div>
<div>

The best of the four flights, and the first with flight computer V2. The rocket still pitched over
off the pad, but far less aggressively than on the earlier flights. The parachute deployed late
(the video cuts out before it opens), and the rocket was recovered and reflown about 20 minutes
later as flight 4.

</div>
</div>

The flight 3 log gives the clearest picture yet of the vibration problem. In the detail plot, the
body rate about the Y axis (wy) is still jagged and noisy, while wz is noticeably smoother. The same
split shows up in the commanded gimbal deflection: cmd_y is extremely noisy and spent much of the
burn pinned at its ±6° limit (about 58% of the boost phase), while cmd_z, driving the X-axis servo,
settled toward zero mid-burn, showing signs of converging on vertical flight. The servo pulse
widths look smoother than the commands because a slew-rate limiter caps how quickly the gimbal can
change direction.

Overall, the flight was visibly more controlled than flight 2, and the rocket reached about 77 m.
The angle from vertical in the overview plot is underreported since the gyro readings are
still corrupted.

<div class="plot">
<a href="/media/tvc-flight3-plots-overview.png" target="_blank" rel="noopener"><img src="/media/tvc-flight3-plots-overview.png" alt="Flight 3 overview plots: altitude, vertical velocity, vertical acceleration, angle from vertical, attitude error, and commanded gimbal deflection versus time" width="1980" height="1710" loading="lazy" decoding="async"></a>
<p class="caption"><em>Flight 3 overview, from liftoff through the start of descent. Click to enlarge.</em></p>
</div>

<div class="plot">
<a href="/media/tvc-flight3-plots-detail.png" target="_blank" rel="noopener"><img src="/media/tvc-flight3-plots-detail.png" alt="Flight 3 detail plots: body angular rates, raw accelerometer, servo pulse widths, and log flags versus time" width="1980" height="1980" loading="lazy" decoding="async"></a>
<p class="caption"><em>Flight 3 detail: body rates, raw accelerometer, servo commands, and log flags. Click to enlarge.</em></p>
</div>

### Flight 4

<div class="media-row narrow-first">
<div>
<video src="/media/tvc-flight4.mp4" poster="/media/tvc-flight4.jpg" width="720" height="1280" controls playsinline preload="metadata" aria-label="Flight 4 of the TVC rocket"></video>
</div>
<div>

Flown about 20 minutes after flight 3 (the pad camera view is at the top of this page), with a
flight log similar to flight 3's. Between flights, the flight computer and recovery
system got minimal inspection, so a problem may have gone unnoticed. The parachute did not
deploy and the rocket was destroyed. With the vibration problem still present
and the spring-loaded ejection system working on only two of four flights, this flight set the
direction for the next version.

</div>
</div>

## What's Next

- **First flights on the custom PCB.** Assembling and bench testing the new flight computer, then
  flying it on its vibration isolators.
- **Pyrotechnic parachute ejection.** Replacing the custom spring-loaded ejection mechanism, which
  was prone to jamming, with a standard pyro-based system.

## Media Gallery

<div class="gallery carousel">
<figure>

![An STM32 Nucleo board and breadboard wired to the two-servo TVC mount on a desk](../../assets/media/tvc-bench-test-nucleo.jpg)

<figcaption>Early bench testing of the TVC mount</figcaption>
</figure>
<figure>

![The rocket hanging horizontally from two strings in a living room](../../assets/media/tvc-inertia-test-1.jpg)

<figcaption>Bifilar pendulum test to measure the rocket's moment of inertia</figcaption>
</figure>
<figure>

![A second view of the rocket suspended from the ceiling by two strings](../../assets/media/tvc-inertia-test-2.jpg)

<figcaption>Bifilar pendulum test, second view</figcaption>
</figure>
<figure>

![Workbench covered in launch pad drawings and aluminum parts](../../assets/media/tvc-launch-pad-build.jpg)

<figcaption>Building the launch pad</figcaption>
</figure>
<figure>

![Breadboarded electronics with a microcontroller, LiPo batteries, and alligator-clip leads](../../assets/media/tvc-pad-electronics-prototype.jpg)

<figcaption>Testing launch pad electronics</figcaption>
</figure>
<figure>

![Two people walking out across a dry lakebed toward the launch site, with mountains in the distance](../../assets/media/tvc-flight2-walkout.jpg)

<figcaption>Walk of shame to crashed rocket on flight 2</figcaption>
</figure>
<figure>

![Trevor kneeling on a cracked dry lakebed next to the rocket after landing](../../assets/media/tvc-flight2-recovery.jpg)

<figcaption>Inspecting flight 2 crater & damage</figcaption>
</figure>
</div>
