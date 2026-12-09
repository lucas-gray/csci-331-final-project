// Compatibility rules between parts that physically or functionally interface.
//
// Each rule names the two categories it connects and a `check(a, b)` function,
// where `a` is the part from the first category and `b` from the second.
// A check returns { ok, message }, or null when either part lacks the data
// needed to decide (the pair is then simply not checked).

function known(...values) {
    return values.every((value) => value !== undefined && value !== null);
}

function pass(message) {
    return { ok: true, message };
}

function fail(message) {
    return { ok: false, message };
}

// Several drivetrain parts share these two checks: matching speed count and
// SRAM T-Type (Eagle Transmission) parts needing other T-Type parts.
function speedCheck(aName, aSpeeds, bName, bSpeeds) {
    const a = [].concat(aSpeeds);
    const b = [].concat(bSpeeds);
    if (a.some((speed) => b.includes(speed))) return null;
    return fail(`Speed mismatch: ${aName} is ${a.join("/")}-speed, ${bName} is ${b.join("/")}-speed`);
}

export const rules = [
    {
        between: ["Frame", "Seatpost"],
        check(frame, seatpost) {
            if (!known(frame.diameter, seatpost.diameter)) return null;
            return frame.diameter === seatpost.diameter
                ? pass(`Seatpost diameter matches (${frame.diameter} mm)`)
                : fail(`Seatpost size mismatch: frame needs ${frame.diameter} mm, seatpost is ${seatpost.diameter} mm`);
        },
    },
    {
        between: ["Frame", "Fork"],
        check(frame, fork) {
            if (!known(frame.headTube, fork.steerer)) return null;
            if (fork.steerer === "tapered" && frame.headTube !== "tapered") {
                return fail("Head tube mismatch: tapered fork steerer won't fit a straight head tube");
            }
            if (known(frame.maxForkTravel, fork.travel) && fork.travel > frame.maxForkTravel) {
                return fail(`Too much travel: fork is ${fork.travel} mm, frame allows up to ${frame.maxForkTravel} mm`);
            }
            return pass("Fork steerer fits the head tube");
        },
    },
    {
        between: ["Fork", "Stem"],
        check(fork, stem) {
            if (!known(fork.steererTop, stem.steererClamp)) return null;
            return fork.steererTop === stem.steererClamp
                ? pass(`Steerer clamp matches (${stem.steererClamp} mm)`)
                : fail(`Steerer mismatch: fork steerer is ${fork.steererTop} mm, stem clamps ${stem.steererClamp} mm`);
        },
    },
    {
        between: ["Stem", "Handlebar"],
        check(stem, handlebar) {
            if (!known(stem.barClamp, handlebar.clamp)) return null;
            return stem.barClamp === handlebar.clamp
                ? pass(`Bar clamp matches (${stem.barClamp} mm)`)
                : fail(`Bar clamp mismatch: stem is ${stem.barClamp} mm, handlebar is ${handlebar.clamp} mm`);
        },
    },
    {
        between: ["Handlebar", "Grips"],
        check(handlebar, grips) {
            if (!known(handlebar.gripDiameter, grips.diameter)) return null;
            return handlebar.gripDiameter === grips.diameter
                ? pass(`Grip diameter matches (${grips.diameter} mm)`)
                : fail(`Grip mismatch: bar ends are ${handlebar.gripDiameter} mm, grips are ${grips.diameter} mm`);
        },
    },
    {
        between: ["Fork", "Front Tire"],
        check(fork, tire) {
            if (!known(fork.wheel, tire.wheel)) return null;
            return fork.wheel === tire.wheel
                ? pass(`Wheel size matches (${tire.wheel}")`)
                : fail(`Wheel size mismatch: fork takes ${fork.wheel}", tire is ${tire.wheel}"`);
        },
    },
    {
        between: ["Frame", "Rear Tire"],
        check(frame, tire) {
            if (!known(frame.rearWheel, tire.wheel)) return null;
            if (frame.rearWheel !== tire.wheel) {
                return fail(`Wheel size mismatch: frame takes a ${frame.rearWheel}" rear wheel, tire is ${tire.wheel}"`);
            }
            if (known(frame.maxTireWidth, tire.width) && tire.width > frame.maxTireWidth) {
                return fail(`Tire too wide: ${tire.width} mm, frame clears up to ${frame.maxTireWidth} mm`);
            }
            return pass(`Rear wheel size matches (${tire.wheel}")`);
        },
    },
    {
        between: ["Frame", "Crankset"],
        check(frame, crankset) {
            if (!known(frame.crankInterface, crankset.interface)) return null;
            if (frame.crankInterface !== crankset.interface) {
                return fail(`Crank interface mismatch: frame needs ${frame.crankInterface}, crankset is ${crankset.interface}`);
            }
            if (known(frame.maxChainring, crankset.chainring) && crankset.chainring > frame.maxChainring) {
                return fail(`Chainring too big: ${crankset.chainring}T, frame allows up to ${frame.maxChainring}T`);
            }
            return pass(`Crank interface matches (${crankset.interface})`);
        },
    },
    {
        between: ["Crankset", "Chain"],
        check(crankset, chain) {
            if (!known(crankset.speeds, chain.speeds)) return null;
            const speeds = speedCheck("crankset", crankset.speeds, "chain", chain.speeds);
            if (speeds) return speeds;
            if (crankset.tType && chain.tType === false) {
                return fail("T-Type chainring needs a T-Type chain");
            }
            return pass(`Chain works with the chainring (${chain.speeds}-speed)`);
        },
    },
    {
        between: ["Cassette", "Chain"],
        check(cassette, chain) {
            if (!known(cassette.speeds, chain.speeds)) return null;
            const speeds = speedCheck("cassette", cassette.speeds, "chain", chain.speeds);
            if (speeds) return speeds;
            if (cassette.tType && chain.tType === false) {
                return fail("T-Type cassette needs a T-Type chain");
            }
            return pass(`Chain matches the cassette (${chain.speeds}-speed)`);
        },
    },
    {
        between: ["Cassette", "Rear Derailleur"],
        check(cassette, derailleur) {
            if (!known(cassette.speeds, derailleur.speeds)) return null;
            const speeds = speedCheck("cassette", cassette.speeds, "derailleur", derailleur.speeds);
            if (speeds) return speeds;
            if (derailleur.tType && cassette.tType === false) {
                return fail("T-Type derailleur needs a T-Type cassette");
            }
            if (known(cassette.largestCog, derailleur.maxCog) && cassette.largestCog > derailleur.maxCog) {
                return fail(`Cog too big: cassette goes to ${cassette.largestCog}T, derailleur handles up to ${derailleur.maxCog}T`);
            }
            return pass(`Derailleur handles the cassette (${cassette.speeds}-speed, up to ${cassette.largestCog}T)`);
        },
    },
    {
        between: ["Chain", "Rear Derailleur"],
        check(chain, derailleur) {
            if (!known(chain.speeds, derailleur.speeds)) return null;
            const speeds = speedCheck("chain", chain.speeds, "derailleur", derailleur.speeds);
            if (speeds) return speeds;
            if (derailleur.tType && chain.tType === false) {
                return fail("T-Type derailleur needs a T-Type chain");
            }
            return pass(`Chain matches the derailleur (${chain.speeds}-speed)`);
        },
    },
    {
        between: ["Shifter", "Rear Derailleur"],
        check(shifter, derailleur) {
            if (!known(shifter.shifting, derailleur.shifting)) return null;
            return shifter.shifting === derailleur.shifting
                ? pass(`Shifter controls the derailleur (${shifter.shifting})`)
                : fail(`Shifting mismatch: shifter is ${shifter.shifting}, derailleur is ${derailleur.shifting}`);
        },
    },
    {
        between: ["Frame", "Rear Derailleur"],
        check(frame, derailleur) {
            if (!derailleur.needsUdh || !known(frame.udh)) return null;
            return frame.udh
                ? pass("Frame has the UDH mount this derailleur needs")
                : fail("This derailleur mounts directly to a UDH, which the frame doesn't have");
        },
    },
    {
        between: ["Frame", "Brake Rotor"],
        check(frame, rotor) {
            if (!known(frame.maxRearRotor, rotor.size)) return null;
            return rotor.size <= frame.maxRearRotor
                ? pass(`Rotor size fits the frame (${rotor.size} mm, up to ${frame.maxRearRotor} mm)`)
                : fail(`Rotor too big: ${rotor.size} mm, frame allows up to ${frame.maxRearRotor} mm`);
        },
    },
];

// Run every rule whose two categories are both filled in `build`
// (an object mapping category name to the selected part).
export function checkBuild(build) {
    const results = [];
    for (const rule of rules) {
        const [first, second] = rule.between;
        if (!build[first] || !build[second]) continue;
        const result = rule.check(build[first], build[second]);
        if (result) results.push({ ...result, between: rule.between });
    }
    return results;
}

// Check one candidate `part` for `category` against what is already picked.
export function checkCandidate(category, part, build) {
    return checkBuild({ ...build, [category]: part }).filter((result) =>
        result.between.includes(category),
    );
}
