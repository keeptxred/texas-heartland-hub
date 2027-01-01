#!/usr/bin/env python3
from __future__ import annotations

import json
import re
import hashlib
import io
import math
import urllib.request
from datetime import date
from pathlib import Path
from typing import Any

from openpyxl import load_workbook

YEAR = 2026
BASE = "https://comptroller.texas.gov/taxes/property-tax/docs"
FILES = {
    "county": f"{BASE}/{YEAR}-county-rates-levies.xlsx",
    "city": f"{BASE}/{YEAR}-city-rates-levies.xlsx",
    "school": f"{BASE}/{YEAR}-school-district-rates-levies.xlsx",
    "special": f"{BASE}/{YEAR}-special-district-rates-levies.xlsx",
}
OUTPUT = Path("src/data/counties.ts")
HOMESTEAD_EXEMPTION = 140_000

COUNTIES = [
"Anderson","Andrews","Angelina","Aransas","Archer","Armstrong","Atascosa","Austin","Bailey","Bandera","Bastrop","Baylor","Bee","Bell","Bexar","Blanco","Borden","Bosque","Bowie","Brazoria","Brazos","Brewster","Briscoe","Brooks","Brown","Burleson","Burnet","Caldwell","Calhoun","Callahan","Cameron","Camp","Carson","Cass","Castro","Chambers","Cherokee","Childress","Clay","Cochran","Coke","Coleman","Collin","Collingsworth","Colorado","Comal","Comanche","Concho","Cooke","Coryell","Cottle","Crane","Crockett","Crosby","Culberson","Dallam","Dallas","Dawson","Deaf Smith","Delta","Denton","DeWitt","Dickens","Dimmit","Donley","Duval","Eastland","Ector","Edwards","Ellis","El Paso","Erath","Falls","Fannin","Fayette","Fisher","Floyd","Foard","Fort Bend","Franklin","Freestone","Frio","Gaines","Galveston","Garza","Gillespie","Glasscock","Goliad","Gonzales","Gray","Grayson","Gregg","Grimes","Guadalupe","Hale","Hall","Hamilton","Hansford","Hardeman","Hardin","Harris","Harrison","Hartley","Haskell","Hays","Hemphill","Henderson","Hidalgo","Hill","Hockley","Hood","Hopkins","Houston","Howard","Hudspeth","Hunt","Hutchinson","Irion","Jack","Jackson","Jasper","Jeff Davis","Jefferson","Jim Hogg","Jim Wells","Johnson","Jones","Karnes","Kaufman","Kendall","Kenedy","Kent","Kerr","Kimble","King","Kinney","Kleberg","Knox","La Salle","Lamar","Lamb","Lampasas","Lavaca","Lee","Leon","Liberty","Limestone","Lipscomb","Live Oak","Llano","Loving","Lubbock","Lynn","Madison","Marion","Martin","Mason","Matagorda","Maverick","McCulloch","McLennan","McMullen","Medina","Menard","Midland","Milam","Mills","Mitchell","Montague","Montgomery","Moore","Morris","Motley","Nacogdoches","Navarro","Newton","Nolan","Nueces","Ochiltree","Oldham","Orange","Palo Pinto","Panola","Parker","Parmer","Pecos","Polk","Potter","Presidio","Rains","Randall","Reagan","Real","Red River","Reeves","Refugio","Roberts","Robertson","Rockwall","Runnels","Rusk","Sabine","San Augustine","San Jacinto","San Patricio","San Saba","Schleicher","Scurry","Shackelford","Shelby","Sherman","Smith","Somervell","Starr","Stephens","Sterling","Stonewall","Sutton","Swisher","Tarrant","Taylor","Terrell","Terry","Throckmorton","Titus","Tom Green","Travis","Trinity","Tyler","Upshur","Upton","Uvalde","Val Verde","Van Zandt","Victoria","Walker","Waller","Ward","Washington","Webb","Wharton","Wheeler","Wichita","Wilbarger","Willacy","Williamson","Wilson","Winkler","Wise","Wood","Yoakum","Young","Zapata","Zavala"
]

SOURCE_HEADERS = {"county":[["COUNTY RATES AND LEVIES",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["2026 COUNTY REPORT OF PROPERTY VALUE",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE FOR GENERAL/ROAD AND BRIDGE FUNDS","TAXABLE VALUE FOR FMFC FUND","NO-NEW-REVENUE RATE","VOTER-APPROVAL RATE","GF M&O TAX RATE","GF I&S TAX RATE","GF TOTAL RATE","R&B M&O TAX RATE","R&B I&S TAX RATE","R&B TOTAL RATE","FMFC M&O RATE","FMFC I&S RATE","FMFC TOTAL  RATE",None,"TOTAL COUNTY TAX RATE","CALCULATED LEVY"]],"city":[["CITY RATES AND LEVIES",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["2026 CITY REPORT OF PROPERTY VALUE",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","TAXING UNIT NAME","SPLIT","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE","NO-NEW-REVENUE RATE","VOTER-APPROVAL RATE","M&O RATE","I&S RATE","TOTAL TAX RATE","CALCULATED LEVY"]],"school":[["ISD RATES AND LEVIES",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["2026 ISD REPORT OF PROPERTY VALUE",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","TAXING UNIT NAME","SPLIT","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE M&O","TAXABLE VALUE I&S","NO-NEW-REVENUE RATE","VOTER-APPROVAL RATE","M&O RATE","I&S RATE","TOTAL TAX RATE","CALCULATED LEVY"]],"special":[["SPECIAL DISTRICT RATES AND LEVIES",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["2026 SPECIAL DISTRICT REPORT OF PROPERTY VALUE",None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None,None],["CAD ID","CAD NAME","COUNTY ID","COUNTY NAME","TAXING UNIT ID","TU NAME","SPLIT","VERSION NAME","VERSION DATE","MARKET VALUE","TAXABLE VALUE","NO-NEW-REVENUE-RATE","VOTER-APPROVAL RATE","M&O RATE",None,"I&S RATE","TOTAL TAX RATE","CALCULATED LEVY"]]}
ROW_COUNTS = {"county": 254, "city": 1243, "school": 1549, "special": 2822}
OFFICIAL_COUNTIES = COUNTIES.copy()
OFFICIAL_COUNTIES[138:142] = ["Lamar", "Lamb", "Lampasas", "La Salle"]

def require(ok, message):
    if not ok:
        raise ValueError(message)

def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "KeepTXRed tax-rate refresh"})
    with urllib.request.urlopen(request, timeout=90) as response:
        require(response.status == 200 and response.geturl() == url, "Source HTTP/identity mismatch")
        payload = response.read(8*1024*1024+1)
    require(payload.startswith(b"PK\x03\x04") and len(payload) <= 8*1024*1024, "Invalid workbook payload")
    return payload

def parse_workbook(category, payload):
    workbook = load_workbook(io.BytesIO(payload), read_only=True, data_only=True)
    try:
        require("Detail" in workbook.sheetnames, "Missing Detail sheet")
        iterator = iter(workbook["Detail"].iter_rows(values_only=True))
        for expected in SOURCE_HEADERS[category]:
            require(list(next(iterator)) == expected, f"{category}: source title/year/header changed")
        header = SOURCE_HEADERS[category][2]
        index = lambda label: header.index(label)
        raw = []
        for r in iterator:
            if all(v in (None, "") for v in r):
                continue
            name = r[index("COUNTY NAME" if category == "county" else "TU NAME" if category == "special" else "TAXING UNIT NAME")]
            rate = r[index("TOTAL COUNTY TAX RATE" if category == "county" else "TOTAL TAX RATE")]
            raw.append([r[index("COUNTY ID")],r[index("COUNTY NAME")],r[index("TAXING UNIT ID")],name,rate,r[index("VERSION NAME")],r[index("VERSION DATE")],r[index("NO-NEW-REVENUE RATE")] if category=="county" else None])
        return raw
    finally:
        workbook.close()

def validate_records(parsed):
    require(set(parsed) == set(ROW_COUNTS), "Unexpected categories")
    versions = set()
    counts = {}
    for category, records in parsed.items():
        require(len(records) == ROW_COUNTS[category], f"{category}: row count changed; review source")
        seen = set(); covered = set(); zeros = 0
        for cid, county, unit, name, rate, status, version_date, nnr in records:
            require(isinstance(cid,str) and re.fullmatch(r"[0-9]{3}",cid) and 1 <= int(cid) <= 254, "Invalid county ID")
            require(county.casefold() == OFFICIAL_COUNTIES[int(cid)-1].casefold(), f"County identity mismatch: {cid} {county}")
            require(isinstance(unit,str) and re.fullmatch(r"[0-9]{3}-[0-9]{3}-[0-9]{2}-[0-9]{3}-[0-9]{3}",unit), "Invalid unit identity")
            require((cid,unit) not in seen, "Duplicate county/unit identity")
            require(isinstance(name,str) and bool(name.strip()), "Missing taxing-unit name")
            require(type(rate) in (int,float) and math.isfinite(rate) and rate >= 0, "Missing/invalid official total rate")
            require(status=="Working" and isinstance(version_date,str) and re.fullmatch(r"[0-9]{1,2}/[0-9]{1,2}/2026",version_date), "Unexpected official version/year")
            if category=="county": require(name.casefold() == county.casefold() and unit == ("191-000-00-188-191" if cid=="191" else f"{cid}-000-00-{cid}-{cid}"), "County taxing-unit mismatch")
            if category=="special": require(name.strip()!=county, "Special district incorrectly identified as county")
            seen.add((cid,unit)); covered.add(cid); versions.add((status,version_date)); zeros += rate==0
        if category in ("county","school"): require(len(covered)==254, f"{category}: missing county coverage")
        counts[category] = {"rows":len(records),"counties":len(covered),"reportedZeros":zeros}
    require(len(versions)==1, "Mixed official versions")
    status, version_date = next(iter(versions))
    m,d,y = map(int,version_date.split("/"))
    return status,date(y,m,d).isoformat(),counts

def district_kind(name: str) -> str:
    upper = name.upper()
    if re.search(r"\bMUD\b|\bMUNICIPAL UTILITY\b", upper):
        return "MUD"
    if re.search(r"\bPID\b|\bPUBLIC IMPROVEMENT\b", upper):
        return "PID"
    if "HOSPITAL" in upper:
        return "hospital"
    if re.search(r"\bCOLLEGE\b|\bCOMM COLL\b", upper):
        return "college"
    if re.search(r"\bEMERGENCY SERVICES?\b|\bESD\b", upper):
        return "ESD"
    return "other"

def generate_entries(parsed):
    status, version_date, counts = validate_records(parsed)
    data = {name: {"countyRate": None, "cities": [], "schools": [], "specials": []} for name in COUNTIES}
    for category, records in parsed.items():
        for cid, county, unit, name, rate, _status, _date, _nnr in records:
            county=OFFICIAL_COUNTIES[int(cid)-1]
            if category=="county": data[county]["countyRate"] = rate
            elif category=="city": data[county]["cities"].append({"name":name.strip(),"rate":rate})
            elif category=="school": data[county]["schools"].append({"name":name.strip(),"rate":rate})
            else: data[county]["specials"].append({"name":name.strip(),"rate":rate,"kind":district_kind(name.strip())})
    entries=[]
    for name in COUNTIES:
        item=data[name]
        require(item["countyRate"] is not None and bool(item["schools"]), "Missing county or school rows")
        city_average=sum(v["rate"] for v in item["cities"])/len(item["cities"]) if item["cities"] else 0.0
        positive=[v for v in item["specials"] if v["rate"]>0]
        special_average=sum(v["rate"] for v in positive)/len(positive) if positive else 0.0
        entries.append({"slug":slug(name),"name":f"{name} County","region":"Texas","countyRate":round(item["countyRate"],6),"cityAvgRate":round(city_average,6),"specialDistrictRate":round(special_average,6),"homesteadExemption":HOMESTEAD_EXEMPTION,"schoolDistricts":sorted(item["schools"],key=lambda v:v["name"]),"specialDistricts":sorted(item["specials"],key=lambda v:v["name"]),"taxYear":YEAR,"dataSource":"Texas Comptroller PTAD"})
    return entries,status,version_date,counts

def render(entries,status,version_date,counts,hashes,prior_text,build_date):
    types = (
        "// Generated by scripts/sync_texas_tax_rates.py. Do not edit manually.\n"
        "export type SchoolDistrict={name:string;rate:number};\n"
        "export type SpecialDistrict={name:string;rate:number;kind:\"MUD\"|\"PID\"|\"hospital\"|\"college\"|\"ESD\"|\"other\"};\n"
        "export type County={slug:string;name:string;region:string;countyRate:number;cityAvgRate:number;specialDistrictRate:number;homesteadExemption:number;schoolDistricts:SchoolDistrict[];specialDistricts:SpecialDistrict[];taxYear:number;dataSource:string};\n"
    )
    meta={"taxYear":YEAR,"lastUpdated":build_date,"sourceVersionDate":version_date,"sourceStatus":status,"sourceUrl":"https://comptroller.texas.gov/taxes/property-tax/rates/","countyCount":254,"sourceRows":counts,"sourceWorkbookSHA256":hashes}
    payload=json.dumps(entries,separators=(",",":"),ensure_ascii=False)
    prior_match=re.search(r'export const TAX_RATE_DATASET=({.*?}) as const;',prior_text)
    if prior_match and f"export const COUNTIES:County[]={payload};" in prior_text:
        old_date=re.search(r'"?lastUpdated"?:"([0-9-]+)"',prior_match.group(1))
        if old_date: meta["lastUpdated"]=old_date.group(1)
    metadata="export const TAX_RATE_DATASET="+json.dumps(meta,separators=(",",":"),ensure_ascii=False)+" as const;\n"
    return types+metadata+f"export const COUNTIES:County[]={payload};\n"+"export function getCountyBySlug(value:string){return COUNTIES.find((county)=>county.slug===value)}\n"

def main():
    parsed={}; hashes={}
    for category,url in FILES.items():
        payload=download(url); hashes[category]=hashlib.sha256(payload).hexdigest(); parsed[category]=parse_workbook(category,payload)
    entries,status,version_date,counts=generate_entries(parsed)
    prior=OUTPUT.read_text(encoding="utf-8")
    result=render(entries,status,version_date,counts,hashes,prior,date.today().isoformat())
    if result!=prior: OUTPUT.write_text(result,encoding="utf-8")
    print(json.dumps({"sourceVersionDate":version_date,"sourceStatus":status,"counts":counts,"hashes":hashes},sort_keys=True))

if __name__=="__main__": main()
