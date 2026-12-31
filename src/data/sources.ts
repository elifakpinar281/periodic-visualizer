export interface Source {
  used: string; 
  text: string;
  url: string;
}

export const sources: Source[] = [
  { used: 'Names, masses, densities, melting and boiling points, electronegativity, electron configurations', text: 'Periodic-Table-JSON, based on Wikipedia. The data was adapted and is licensed under CC BY-SA 3.0.', url: 'https://github.com/Bowserinator/Periodic-Table-JSON' },
  { used: 'Collection of most other element data', text: 'Ł. Mentel. mendeleev, a Python resource for properties of chemical elements, ions and isotopes (since 2014).', url: 'https://github.com/lmmentel/mendeleev' },
  { used: 'Isotopes, half-lives and types of decay', text: 'F. G. Kondev et al. The NUBASE2020 evaluation of nuclear physics properties. Chinese Physics C 45, 030001 (2021).', url: 'https://doi.org/10.1088/1674-1137/abddae' },
  { used: 'Ionisation energies', text: 'A. Kramida et al. NIST Atomic Spectra Database (2023).', url: 'https://physics.nist.gov/asd' },
  { used: 'Electron affinity', text: 'T. Andersen. Atomic negative ions: structure, dynamics and collisions. Physics Reports 394, 157 (2004).', url: 'https://doi.org/10.1016/j.physrep.2004.01.001' },
  { used: 'Elements in the crust and in sea water, specific heat', text: 'W. M. Haynes (ed.). CRC Handbook of Chemistry and Physics, 95th edition (2014).', url: 'https://hbcp.chemnetbase.com/' },
  { used: 'Atomic radius', text: 'J. C. Slater. Atomic Radii in Crystals. Journal of Chemical Physics 41, 3199 (1964).', url: 'https://doi.org/10.1063/1.1725697' },
  { used: 'Atomic radius where Slater gives none', text: 'P. Pyykkö and M. Atsumi. Molecular Single-Bond Covalent Radii for Elements 1-118. Chemistry - A European Journal 15, 186 (2009).', url: 'https://doi.org/10.1002/chem.200800987' },
  { used: 'Usual charges in compounds', text: 'The Wikipedia article on oxidation states.', url: 'https://en.wikipedia.org/wiki/Oxidation_state' },
  { used: 'Colours of the metals', text: 'M. N. Polyanskiy. Refractiveindex.info database of optical constants. Scientific Data 11, 94 (2024). The measurements are by Johnson and Christy, Rakić, Mathewson, Smith, Querry, Hagemann, Inagaki, Weaver, Aspnes, McPeak, Ciesielski and their co-authors.', url: 'https://refractiveindex.info/' },
  { used: 'From wavelengths to screen colours', text: 'C. Wyman, P.-P. Sloan and P. Shirley. Simple Analytic Approximations to the CIE XYZ Color Matching Functions. Journal of Computer Graphics Techniques 2 (2013).', url: 'https://jcgt.org/published/0002/02/01/' },
  { used: 'Lines in the light of an element', text: 'J. E. Sansonetti and W. C. Martin. Handbook of Basic Atomic Spectroscopic Data. NIST (2005). This is the reference for the wavelengths. The brightness of the lines is simplified.', url: 'https://www.nist.gov/pml/handbook-basic-atomic-spectroscopic-data' },
  { used: 'Crystals and molecules', text: 'A. H. Larsen et al. The atomic simulation environment. Journal of Physics: Condensed Matter 29, 273002 (2017). The more complicated crystals use published lattice constants entered by hand.', url: 'https://ase-lib.org/' },
  { used: 'Electron clouds', text: 'J. C. Slater. Atomic Shielding Constants. Physical Review 36, 57 (1930), with the hydrogen solutions of the Schrödinger equation.', url: 'https://doi.org/10.1103/PhysRev.36.57' },
];
