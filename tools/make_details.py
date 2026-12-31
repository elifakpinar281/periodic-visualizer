import json

from mendeleev import element

YEAR = 31556952
SECONDS = {
    "minute": 60, "hour": 3600, "day": 86400, "year": YEAR, "sec": 1,
    "msec": 1e-3, "usec": 1e-6, "nsec": 1e-9, "psec": 1e-12, "asec": 1e-18, "zsec": 1e-21, "ysec": 1e-24,
    "kyear": 1e3 * YEAR, "Myear": 1e6 * YEAR, "Gyear": 1e9 * YEAR, "Tyear": 1e12 * YEAR,
    "Pyear": 1e15 * YEAR, "Eyear": 1e18 * YEAR, "Zyear": 1e21 * YEAR, "Yyear": 1e24 * YEAR,
}
MAX_ISOTOPES = 9


def get_isotopes(item):
    number = item.atomic_number
    natural, others = [], []
    for isotope in item.isotopes:
        half_life = None
        if isotope.half_life and isotope.half_life_unit:
            half_life = isotope.half_life * SECONDS[isotope.half_life_unit]
        mode = None
        modes = [m for m in isotope.decay_modes if m.intensity and not m.is_allowed_not_observed]
        if modes:
            mode = max(modes, key=lambda m: m.intensity).mode
        entry = [isotope.mass_number, isotope.abundance or None, float(f"{half_life:.4g}") if half_life else None, mode if half_life else None]
        if isotope.abundance:
            natural.append(entry)
        elif half_life and half_life > 1e-9 and (number, isotope.mass_number) != (118, 295):  # Og-295 is not confirmed
            others.append(entry)
    others.sort(key=lambda entry: -entry[2])
    chosen = natural + others[: max(MAX_ISOTOPES - len(natural), 1)]
    return sorted(chosen)


result = {}
for number in range(1, 119):
    item = element(number)
    energies = [round(item.ionenergies[step], 2) for step in sorted(item.ionenergies)]
    result[item.symbol] = {
        "ionisation": energies[:30],
        "radius": item.atomic_radius or item.covalent_radius_pyykko,
        "affinity": round(item.electron_affinity, 3) if item.electron_affinity else None,
        "charges": item.oxistates,
        "specificHeat": item.specific_heat_capacity,
        "sea": item.abundance_sea,
        "isotopes": get_isotopes(item),
    }
json.dump(result, open("src/data/details.json", "w"), separators=(",", ":"))
