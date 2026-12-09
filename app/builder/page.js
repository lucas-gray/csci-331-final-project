"use client";

import { useState } from "react";
import styles from "./builder.module.css";
import parts from "./parts.json";
import { checkBuild, checkCandidate } from "./compatibility";

const categories = Object.keys(parts);

const placeholders = {
    Grips: "Choose grips",
};

function placeholder(category) {
    return placeholders[category] ?? `Choose a ${category.toLowerCase()}`;
}

function slotLabel(category, part) {
    return category === "Seatpost" ? `${part.name} · ${part.diameter} mm` : part.name;
}

function partDescription(category, part) {
    if (category === "Frame") return `Takes a ${part.diameter} mm seatpost`;
    if (category === "Seatpost") return `${part.diameter} mm seatpost`;
    return part.spec;
}

export default function Builder() {
    const [category, setCategory] = useState("Frame");
    // Maps each category name to the selected part (missing = nothing picked).
    const [build, setBuild] = useState({});

    const results = checkBuild(build);
    const problemCategories = new Set(
        results.filter((result) => !result.ok).flatMap((result) => result.between),
    );

    function selectPart(part) {
        setBuild({ ...build, [category]: part });
    }

    return (
        <main className={styles.container}>
            <h1>Build My Bike</h1>

            <div className={styles.builder}>
                <section className={styles.panel}>
                    <h2>My Build</h2>

                    <div className={styles.slots}>
                        {categories.map((name) => (
                            <button
                                key={name}
                                className={`${styles.slot} ${problemCategories.has(name) ? styles.slotProblem : ""}`}
                                aria-pressed={category === name}
                                onClick={() => setCategory(name)}
                            >
                                <strong>{name}</strong>
                                <span className={build[name] ? "" : styles.slotEmpty}>
                                    {build[name] ? slotLabel(name, build[name]) : placeholder(name)}
                                </span>
                            </button>
                        ))}
                    </div>

                    {results.length > 0 && (
                        <ul className={styles.statusList}>
                            {results.map((result) => (
                                <li
                                    key={result.between.join("-")}
                                    className={result.ok ? styles.statusOk : styles.statusWarn}
                                >
                                    <span className={styles.statusPair}>{result.between.join(" + ")}:</span>{" "}
                                    {result.message}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className={styles.panel}>
                    <h2>{category} options</h2>

                    <ul className={styles.parts}>
                        {parts[category].map((part) => {
                            const selected = build[category] === part;
                            const fits = checkCandidate(category, part, build);

                            return (
                                <li
                                    key={`${part.name}-${part.diameter ?? part.spec}`}
                                    className={styles.partRow}
                                >
                                    <div>
                                        <strong>{part.name}</strong>
                                        <p>{partDescription(category, part)}</p>

                                        {fits.map((fit) => (
                                            <p
                                                key={fit.between.join("-")}
                                                className={`${styles.fit} ${fit.ok ? styles.fitOk : styles.fitWarn}`}
                                            >
                                                {fit.message}
                                            </p>
                                        ))}
                                    </div>

                                    <button
                                        className={styles.selectButton}
                                        disabled={selected}
                                        onClick={() => selectPart(part)}
                                    >
                                        {selected ? "Selected" : "Select"}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            </div>

            <footer className={styles.sources}>
                <small>
                    Bike data (modified): © Bike Index and Bike Book contributors.{" "}
                    <a href="https://bikeindex.org/bikebook_schemas/m/trek/2026/fuel-plus-mx-9-9-x0-axs-gen-2">
                        Bike Book by Bike Index
                    </a>
                    {" · "}
                    <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                        CC BY-SA 4.0
                    </a>
                    <br />
                    Seatpost specs:{" "}
                    <a href="https://ritcheylogic.com/bike/seatposts/comp-2-bolt-seatpost">
                        Ritchey Comp 2-Bolt
                    </a>
                </small>
            </footer>
        </main>
    );
}
