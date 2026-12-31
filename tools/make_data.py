import json
import math
import random

from ase import Atoms
from ase.build import molecule
from ase.data import atomic_numbers, chemical_symbols, covalent_radii, reference_states
from ase.spacegroup import crystal

random.seed(7) 


def write_json(path, data):
    with open(path, "w", encoding="utf-8") as file:
        json.dump(data, file, separators=(",", ":"), ensure_ascii=False)


elements = {}
for element in json.load(open("src/data/elements.json", encoding="utf-8")):
    elements[element["symbol"]] = element

ROOM_TEMPERATURE = {"Na": 4.291, "K": 5.328, "Rb": 5.703, "Cs": 6.141}
NOT_SIMPLE = ["Se", "Te", "La", "Pr", "Nd"]

crystals = {}
for number, state in enumerate(reference_states):
    symbol = chemical_symbols[number]
    if symbol == "C":
        continue  # graphite is added below
    if state is None or symbol in NOT_SIMPLE or symbol not in elements:
        continue
    if state["symmetry"] not in ["fcc", "bcc", "hcp", "diamond"]:
        continue
    if elements[symbol]["phase"] != "Solid":
        continue
    a = ROOM_TEMPERATURE.get(symbol, state["a"])
    c = round(a * state["c/a"], 3) if state["symmetry"] == "hcp" else a
    crystals[symbol] = {"lattice": state["symmetry"], "a": a, "c": c}
write_json("src/data/crystals.json", crystals)

def get_radius(symbol):
    return covalent_radii[atomic_numbers[symbol]]


def make_structure(atoms, max_bond=None):
    """Centres the atoms and lists which ones are neighbours."""
    positions = atoms.get_positions()
    positions -= (positions.max(axis=0) + positions.min(axis=0)) / 2
    symbols = atoms.get_chemical_symbols()
    bonds = []
    for i in range(len(symbols)):
        for j in range(i + 1, len(symbols)):
            distance = float(((positions[i] - positions[j]) ** 2).sum() ** 0.5)
            if max_bond is None:
                is_bond = distance < 1.25 * (get_radius(symbols[i]) + get_radius(symbols[j]))
            else:
                is_bond = distance < max_bond and symbols[i] != symbols[j]
            if is_bond:
                bonds.append([i, j])
    result = []
    for symbol, (x, y, z) in zip(symbols, positions):
        result.append([symbol, round(float(x), 3), round(float(z), 3), round(float(-y), 3)])
    return {"atoms": result, "bonds": bonds}


def cut_block(unit_cell, repeat):
    """Repeats the cell and keeps the atoms on the far faces, so the block looks complete."""
    big = unit_cell.repeat([repeat[0] + 1, repeat[1] + 1, repeat[2] + 1])
    scaled = big.get_scaled_positions(wrap=False)
    keep = []
    for index, position in enumerate(scaled):
        inside = True
        for axis in range(3):
            if position[axis] * (repeat[axis] + 1) > repeat[axis] + 0.001:
                inside = False
        if inside:
            keep.append(index)
    return big[keep]


def make_crystal(symbols, basis, spacegroup, a, c=None, gamma=90, repeat=(2, 2, 2), max_bond=None):
    unit_cell = crystal(symbols, basis, spacegroup=spacegroup, cellpar=[a, a, c or a, 90, 90, gamma])
    print("  %-10s %.2f g/cm3" % (unit_cell.get_chemical_formula(), unit_cell.get_masses().sum() / 0.60221 / unit_cell.get_volume()))
    return make_structure(cut_block(unit_cell, repeat), max_bond)


def rocksalt(metal, other, a):
    return make_crystal([metal, other], [(0, 0, 0), (0.5, 0.5, 0.5)], 225, a, repeat=(1, 1, 1) if a > 5 else (2, 2, 2), max_bond=a * 0.52)


def fluorite(metal, other, a):
    return make_crystal([metal, other], [(0, 0, 0), (0.25, 0.25, 0.25)], 225, a, repeat=(1, 1, 1), max_bond=a * 0.45)


def zincblende(first, second, a):
    return make_crystal([first, second], [(0, 0, 0), (0.25, 0.25, 0.25)], 216, a, max_bond=a * 0.45)


def wurtzite(first, second, a, c, u):
    return make_crystal([first, second], [(1 / 3, 2 / 3, 0), (1 / 3, 2 / 3, u)], 186, a, c, 120, (2, 2, 1), a * 0.7)


def alloy(spacegroup, a, host, others, repeat):
    """Replaces a share of the host atoms at random, like in a real solid solution."""
    atoms = cut_block(crystal([host], [(0, 0, 0)], spacegroup=spacegroup, cellpar=[a, a, a, 90, 90, 90]), repeat)
    symbols = atoms.get_chemical_symbols()
    free = list(range(len(symbols)))
    random.shuffle(free)
    for symbol, share in others:
        for _ in range(max(1, round(share * len(symbols)))):
            symbols[free.pop()] = symbol
    atoms.set_chemical_symbols(symbols)
    structure = make_structure(atoms)
    structure["bonds"] = []
    return structure


FCC, BCC = 225, 229
structures = {}

for name, ase_name in {
    "water": "H2O", "hydrogen-peroxide": "H2O2", "carbon-dioxide": "CO2", "carbon-monoxide": "CO",
    "methane": "CH4", "benzene": "C6H6", "ethene": "C2H4", "ammonia": "NH3", "hydrogen-chloride": "HCl",
    "hydrogen-fluoride": "HF", "hydrogen-sulfide": "SH2", "sulfur-dioxide": "SO2",
    "nitrogen-dioxide": "NO2", "nitrous-oxide": "N2O", "carbon-tetrafluoride": "CF4",
    "ethanol": "CH3CH2OH", "acetic-acid": "CH3COOH",
}.items():
    structures[name] = make_structure(molecule(ase_name))

print("Densities, compare them with a reference:")
structures["table-salt"] = rocksalt("Na", "Cl", 5.640)
structures["potassium-chloride"] = rocksalt("K", "Cl", 6.293)
structures["magnesium-oxide"] = rocksalt("Mg", "O", 4.212)
structures["calcium-oxide"] = rocksalt("Ca", "O", 4.811)
structures["galena"] = rocksalt("Pb", "S", 5.936)
structures["fluorite"] = fluorite("Ca", "F", 5.463)
structures["zinc-sulfide"] = zincblende("Zn", "S", 5.409)
structures["gallium-arsenide"] = zincblende("Ga", "As", 5.653)
structures["silicon-carbide"] = zincblende("Si", "C", 4.360)
structures["gallium-nitride"] = wurtzite("Ga", "N", 3.189, 5.185, 0.377)
structures["zinc-oxide"] = wurtzite("Zn", "O", 3.250, 5.207, 0.382)
structures["rust"] = make_crystal(["Fe", "O"], [(0, 0, 0.3553), (0.3059, 0, 0.25)], 167, 5.038, 13.772, 120, (1, 1, 1), 2.3)
structures["corundum"] = make_crystal(["Al", "O"], [(0, 0, 0.3522), (0.3063, 0, 0.25)], 167, 4.759, 12.991, 120, (1, 1, 1), 2.1)
structures["rutile"] = make_crystal(["Ti", "O"], [(0, 0, 0), (0.305, 0.305, 0)], 136, 4.594, 2.959, 90, (2, 2, 3), 2.2)
structures["quartz"] = make_crystal(["Si", "O"], [(0.4697, 0, 2 / 3), (0.4135, 0.2669, 0.7858)], 154, 4.913, 5.405, 120, (2, 2, 2), 1.8)
structures["pyrite"] = make_crystal(["Fe", "S"], [(0, 0, 0), (0.385, 0.385, 0.385)], 205, 5.418, repeat=(1, 1, 1), max_bond=2.4)
structures["nitinol"] = make_crystal(["Ni", "Ti"], [(0, 0, 0), (0.5, 0.5, 0.5)], 221, 3.015, repeat=(3, 3, 3), max_bond=0.1)

structures["brass"] = alloy(FCC, 3.68, "Cu", [("Zn", 0.30)], (2, 2, 2))
structures["bronze"] = alloy(FCC, 3.67, "Cu", [("Sn", 0.06)], (2, 2, 2))
structures["rose-gold"] = alloy(FCC, 3.87, "Au", [("Cu", 0.50)], (2, 2, 2))
structures["sterling-silver"] = alloy(FCC, 4.07, "Ag", [("Cu", 0.12)], (2, 2, 2))
structures["electrum"] = alloy(FCC, 4.08, "Au", [("Ag", 0.40)], (2, 2, 2))
structures["cupronickel"] = alloy(FCC, 3.59, "Cu", [("Ni", 0.25)], (2, 2, 2))
structures["stainless-steel"] = alloy(FCC, 3.59, "Fe", [("Cr", 0.19), ("Ni", 0.09)], (2, 2, 2))

iron = cut_block(crystal(["Fe"], [(0, 0, 0)], spacegroup=BCC, cellpar=[2.87, 2.87, 2.87, 90, 90, 90]), (3, 3, 3))
iron += Atoms("C2", positions=[(2.87 * 1.5, 2.87 * 1, 2.87 * 3), (2.87 * 1.5, 0, 2.87 * 2)])
steel = make_structure(iron)
steel["bonds"] = []
structures["steel"] = steel

HEX = [90, 90, 120]
CUBE = [90, 90, 90]
SPECIAL = {
    "C": ([(0, 0, 0.25), (1 / 3, 2 / 3, 0.25)], 194, [2.464, 2.464, 6.711], HEX, (4, 4, 1), 1.6),
    "P": ([(0, 0.1017, 0.0806)], 64, [3.3136, 10.478, 4.3763], CUBE, (3, 1, 2), 2.4),
    "As": ([(0, 0, 0.2271)], 166, [3.7598, 3.7598, 10.5475], HEX, (3, 3, 1), 2.7),
    "Sb": ([(0, 0, 0.2335)], 166, [4.307, 4.307, 11.273], HEX, (3, 3, 1), 3.1),
    "Bi": ([(0, 0, 0.2339)], 166, [4.546, 4.546, 11.862], HEX, (3, 3, 1), 3.3),
    "Se": ([(0.2254, 0, 1 / 3)], 152, [4.366, 4.366, 4.9536], HEX, (3, 3, 2), 2.6),
    "Te": ([(0.2633, 0, 1 / 3)], 152, [4.4572, 4.4572, 5.929], HEX, (3, 3, 2), 3.0),
    "I": ([(0, 0.1543, 0.1174)], 64, [7.2501, 4.7761, 9.7711], CUBE, (2, 2, 1), 2.9),
    "Ga": ([(0, 0.1549, 0.081)], 64, [4.5192, 7.6586, 4.5258], CUBE, (3, 2, 3), 2.6),
    "In": ([(0, 0, 0)], 139, [3.2523, 3.2523, 4.9461], CUBE, (3, 3, 2), 0),
    "Sn": ([(0, 0, 0)], 141, [5.8318, 5.8318, 3.1819], CUBE, (2, 2, 3), 3.1),
    "Mn": ([(0, 0, 0), (0.3176, 0.3176, 0.3176), (0.356, 0.356, 0.0342), (0.0901, 0.0901, 0.2821)], 217, [8.9125] * 3, CUBE, (1, 1, 1), 0),
    "Hg": ([(0, 0, 0)], 166, [3.457, 3.457, 6.664], HEX, (3, 3, 2), 0),
    "Po": ([(0, 0, 0)], 221, [3.359] * 3, CUBE, (3, 3, 3), 0),
    "Pa": ([(0, 0, 0)], 139, [3.925, 3.925, 3.238], CUBE, (3, 3, 3), 0),
    "U": ([(0, 0.1025, 0.25)], 63, [2.854, 5.870, 4.955], CUBE, (4, 2, 2), 0),
    "Sm": ([(0, 0, 0), (0, 0, 0.2222)], 166, [3.629, 3.629, 26.207], HEX, (3, 3, 1), 0),
}
for symbol, a, c in [("La", 3.774, 12.171), ("Pr", 3.672, 11.833), ("Nd", 3.658, 11.797), ("Pm", 3.65, 11.65),
                     ("Am", 3.468, 11.241), ("Cm", 3.496, 11.331), ("Bk", 3.416, 11.069), ("Cf", 3.38, 11.025)]:
    SPECIAL[symbol] = ([(0, 0, 0), (1 / 3, 2 / 3, 0.25)], 194, [a, a, c], HEX, (3, 3, 1), 0)

print("Element densities, compared with the data file:")
for symbol, (basis, group, size, angles, repeat, bond) in SPECIAL.items():
    unit_cell = crystal([symbol] * len(basis), basis, spacegroup=group, cellpar=size + angles)
    density = elements[symbol]["atomicMass"] * len(unit_cell) / 0.60221 / unit_cell.get_volume()
    print("  %-2s %.2f / %s" % (symbol, density, elements[symbol]["density"]))
    structure = make_structure(cut_block(unit_cell, repeat), 0.1)
    if bond:
        atoms = structure["atoms"]
        for i in range(len(atoms)):
            for j in range(i + 1, len(atoms)):
                if sum((atoms[i][k] - atoms[j][k]) ** 2 for k in (1, 2, 3)) < bond ** 2:
                    structure["bonds"].append([i, j])
    structures["element-" + symbol] = structure

for symbol, length in {"H": 0.741, "N": 1.098, "O": 1.208, "F": 1.412, "Cl": 1.988, "Br": 2.281}.items():
    structures["element-" + symbol] = make_structure(Atoms(symbol + "2", positions=[(0, 0, 0), (length, 0, 0)]), 0.1)
    structures["element-" + symbol]["bonds"] = [[0, 1]]
ring = []
for i in range(8):
    angle = i * math.pi / 4
    ring.append((2.34 * math.cos(angle), 2.34 * math.sin(angle), 0.5 if i % 2 else -0.5))
structures["element-S"] = make_structure(Atoms("S8", positions=ring))

write_json("src/data/structures.json", structures)
for name, structure in structures.items():
    print("  %-22s %3d atoms %3d links" % (name, len(structure["atoms"]), len(structure["bonds"])))
