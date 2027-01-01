// Historical comparison only; no live election data or election feature activation.
// Source: TLC analyses25.pdf, printed proposal pages; Governor Proclamation 41-4245 (Nov 19, 2025).
export const AMENDMENT_2025_LOOKUP = [
  [
    1,
    "SJR 59",
    "Technical college capital funding",
    "Public funding",
    "certified",
    1
  ],
  [
    2,
    "SJR 18",
    "Capital-gains tax prohibition for specified taxpayers",
    "Tax restriction",
    "certified",
    9
  ],
  [
    3,
    "SJR 5",
    "Bail denial in specified felony circumstances",
    "Criminal procedure",
    "certified",
    13
  ],
  [
    4,
    "HJR 7",
    "Redirect a share of sales-tax receipts to water funding",
    "Public funding",
    "certified",
    21
  ],
  [
    5,
    "HJR 99",
    "Retail animal-feed inventory property-tax exemption authority",
    "Property-tax authority",
    "certified",
    29
  ],
  [
    6,
    "HJR 4",
    "Restrictions on securities-related occupation and transaction taxes",
    "Tax restriction",
    "certified",
    33
  ],
  [
    7,
    "HJR 133",
    "Property-tax relief authority for qualifying surviving veteran spouses",
    "Property-tax authority",
    "certified",
    39
  ],
  [
    8,
    "HJR 2",
    "Prohibition on specified death and transfer taxes",
    "Tax restriction",
    "certified",
    45
  ],
  [
    9,
    "HJR 1",
    "Income-producing tangible personal property exemption authority",
    "Property-tax authority",
    "certified",
    49
  ],
  [
    10,
    "SJR 84",
    "Temporary homestead improvement relief authority after complete fire destruction",
    "Property-tax authority",
    "certified",
    53
  ],
  [
    11,
    "SJR 85",
    "Authority to increase elderly or disabled school-tax homestead exemption",
    "Property-tax authority",
    "certified",
    57
  ],
  [
    12,
    "SJR 27",
    "Judicial conduct oversight and sanctions changes",
    "Government structure",
    "certified",
    63
  ],
  [
    13,
    "SJR 2",
    "General school-district homestead exemption increase",
    "Property-tax provision",
    "certified",
    73
  ],
  [
    14,
    "SJR 3",
    "Dementia research institute and fund proposal",
    "Public funding",
    "omitted",
    79
  ],
  [
    15,
    "SJR 34",
    "Parents' primary decision-making role",
    "Constitutional rights",
    "certified",
    87
  ],
  [
    16,
    "SJR 37",
    "Clarify US citizenship requirement for voters",
    "Voter qualifications",
    "certified",
    91
  ],
  [
    17,
    "HJR 34",
    "Border-security infrastructure-related property-tax exemption authority",
    "Property-tax authority",
    "certified",
    95
  ]
] as const;

export const AMENDMENT_TO_FOLLOWUP = {
  "Public funding": "Check appropriations, the fund's permitted uses and the implementing agency's records.",
  "Tax restriction": "Check the taxpayers and tax types expressly covered in the constitutional text; do not infer a change to every tax.",
  "Criminal procedure": "Check the applicable offense, statutory procedure and court record; not an automatic outcome for a particular case.",
  "Property-tax authority": "Check enabling law, the relevant taxing unit, eligibility and applicable tax year before calculating relief.",
  "Property-tax provision": "Check the enrolled resolution, companion law and tax year; see the Proposition 13 example below.",
  "Government structure": "Check the amended provision and any transition or implementation rules.",
  "Constitutional rights": "Check the adopted text and relevant law; specific rights questions may depend on the facts.",
  "Voter qualifications": "Check the applicable election statutes and official registration guidance."
} as const;
