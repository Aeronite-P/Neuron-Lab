# Decisions log

These are choices made overnight without the user, each with a one-line reason.

- **No AI co-author trailer in commits.** The user's standing rule is that repos show only them as contributor.
- **Classic scripts on `window.NF` plus one module boot script.** ES modules loaded from local files are blocked under `file://`; classic scripts are not, so double-click still works.
- **The tour's membrane stages use the canonical HH 1952 squid parameters at 6.3 °C.** They give the textbook +40 mV peak and −75 mV undershoot that the brief asks for, and they are what the tests check.
- **Ca²⁺ is the single extra color (soft green), used in stage 10 and Explore.** Stage 10 requires calcium and the brief suggests Ca²⁺ as the extra color.
- **Neurotransmitter is drawn in the structure color.** It is the cell's own packaged material; this avoids a sixth color.
- **The tour stimulus is a smooth input current (alpha shape, about 1 ms)** rather than a square step. The approach to threshold is then visible and gradual, like real summed input.
- **"Threshold" in the tour is the moment the net ionic current turns inward,** not a fixed voltage. This matches spec §3.2 and avoids misconception 5.
- **Myelinated nodes use HH kinetics with gNa 2500, gK 80 and gL 10 mS/cm², and 150 myelin wraps.** With these values a 10 µm fiber conducts reliably and runs about 10× faster than an unmyelinated 10 µm axon at the same temperature. Spec node values are 1000–2000 Nav/µm².
- **Leak reversal is balanced per compartment so every compartment rests at exactly −65 mV.** Without this, the sealed end fired spontaneously.
- **The MS scenario's temperature scale is display °C = model °C + 8.** The squid HH kinetics only show heat block in a cooler range. The direction and mechanism (warmer means briefer Na⁺ current, so less charge reaches the next node) are real, and they reproduce Uhthoff: a fiber with damaged internodes (wraps 8) conducts at "37 °C", blocks at "38.5 °C", and 4-AP rescues it.
- **Juxtaparanodal Kv1 exposure rises smoothly as myelin thins,** using 1/(1+(wraps/3)²). A hard switch made the results jumpy.
