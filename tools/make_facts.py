import json
import warnings

import numpy as np
from mendeleev import get_all_elements
from refractiveindex import RefractiveIndexMaterial

warnings.filterwarnings("ignore")
nm = np.arange(400, 701, 5)

bell = lambda x, m, a, b: np.exp(-0.5 * ((x - m) * np.where(x < m, a, b)) ** 2)
X = 1.056 * bell(nm, 599.8, 0.0264, 0.0323) + 0.362 * bell(nm, 442.0, 0.0624, 0.0374) - 0.065 * bell(nm, 501.1, 0.0490, 0.0382)
Y = 0.821 * bell(nm, 568.8, 0.0213, 0.0247) + 0.286 * bell(nm, 530.9, 0.0613, 0.0322)
Z = 1.217 * bell(nm, 437.0, 0.0845, 0.0278) + 0.681 * bell(nm, 459.0, 0.0385, 0.0725)
to_rgb = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
raw = lambda light: to_rgb @ np.array([(light * c).sum() for c in (X, Y, Z)])
white = raw(np.ones(len(nm)))

SOURCES = ["Johnson", "McPeak", "Rakic-LD", "Querry", "Windt", "Weaver", "Hagemann", "Mathewson-298K",
           "Golovashkin-293K", "Golovashkin-295K", "Mathewson", "Inagaki", "Smith", "Rodriguez-de Marcos", "Larruquert", "Palm", "Whang",
           "Aspnes", "Schinke", "Ciesielski"]
SKIP = {"H", "He", "N", "O", "F", "Ne", "Cl", "Ar", "Kr", "Xe", "Rn", "C", "Se", "B", "S", "P", "I", "Br"}

elements = json.load(open("src/data/elements.json", encoding="utf-8"))
extra = {e.symbol: e for e in get_all_elements()}
found = []
CORRECT_YEARS = {"Nd": 1885, "Y": 1794, "Bh": 1981, "Nh": 2004, "Se": 1817, "Br": 1825, "Os": 1803, "Ir": 1803, "Co": 1735, "Am": 1944, "Rn": 1900, "Fm": 1952}

for element in elements:
    symbol = element["symbol"]
    info = extra[symbol]
    element["reflectance"] = None
    if symbol not in SKIP:
        for source in SOURCES:
            try:
                material = RefractiveIndexMaterial(shelf="main", book=symbol, page=source)
                n = np.array([float(np.squeeze(material.get_refractive_index(w))) for w in nm])
                k = np.array([float(np.squeeze(material.get_extinction_coefficient(w))) for w in nm])
            except Exception:
                continue
            light = ((n - 1) ** 2 + k ** 2) / ((n + 1) ** 2 + k ** 2)
            if not np.isfinite(light).all():
                continue
            element["reflectance"] = [round(float(v), 3) for v in np.clip(raw(light) / white, 0.02, 1)]
            found.append((symbol, source, element["reflectance"]))
            break
    clean = lambda v: None if v is None else float("%.4g" % v)
    element["crust"] = clean(info.abundance_crust)  # mg per kg of rock
    element["heatConductivity"] = clean(info.thermal_conductivity)  # W/(m K)
    element["radioactive"] = bool(info.is_radioactive)
    element["year"] = info.discovery_year
    element["discoverers"] = info.discoverers
    element["year"] = CORRECT_YEARS.get(element["symbol"], element["year"])
json.dump(elements, open("src/data/elements.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(found), "measured colours")
for row in found:
    print(*row)
