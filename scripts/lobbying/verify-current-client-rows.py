#!/usr/bin/env python3
"""Read only exact illustrative TEC registration rows; never export personal contact fields."""
import sys, re, io, json, zipfile, xml.etree.ElementTree as ET, datetime

# The PDF and XLSX carry these literal source spellings, including a prefix and
# punctuation variant; do not use fuzzy client matching or a name-only lookup.
EXPECTED = {
    "#1 A LifeSafer of Texas Interlock, Inc.": ("54009", "Cantella, Richard C.", "02/16/2026", "12/31/2026", "PROSPECT", "LOBBCOMP03"),
    "1A Smart Start LLC": ("65598", "Coffey, Debra", "01/01/2026", "12/31/2026", "PAID", "LOBBCOMP01"),
    "1AU Technologies, Inc": ("70972", "Hughs, Ruth R.", "05/05/2026", "12/31/2026", "PROSPECT", "LOBBCOMP04"),
}
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
FIELDS = ["Client Name","FilerID","Lobby Name","Lobby Addr 1","Lobby Addr 2","City","State","Zip","Phone Number","Start","Stop","Method Payment","Amount"]

def require(ok, message):
    if not ok: raise ValueError(message)

def normalize_name(raw, expected):
    # Full source name must be exact, allowing only TEC's display honorific.
    require(raw == expected or raw in [expected+" (Mr.)", expected+" (Ms.)", expected+" (The Honorable)", expected+" (The"], "illustrative registrant name changed")
    return expected

def check_fact(client, fact, seen):
    require(client not in seen, "duplicate illustrative relationship")
    expected = EXPECTED[client]
    require(tuple(fact) == expected, "illustrative relationship facts changed")
    seen[client] = list(fact)

def parse_pdf_page(text):
    require("2026 Lobbyist With Clients" in text and "Ordered By Client Name" in text,"wrong official client PDF report")
    stamps = re.findall(r"Printed On ([A-Z][a-z]{2}\s+\d{1,2},\s+2026)", text)
    require(len(stamps)==1, "missing or duplicate registry PDF printed date")
    stamp = datetime.datetime.strptime(stamps[0], "%b %d, %Y").date().isoformat()
    seen, current = {}, None
    for line in text.splitlines():
        group = re.match(r"^\s*#\d+\s{2,}(.+?)\s*$",line)
        if group: current = group.group(1); continue
        if current not in EXPECTED: continue
        expected = EXPECTED[current]
        row = re.match(r"^\s*(\d+)\s+(.+?)\s{2,}.*?\b(\d{2}/\d{2}/2026)\s+to\s+(\d{2}/\d{2}/2026)\s+(PAID|PROSPECT|EARNED)\s+(LOBBCOMP[A-Z0-9]+)\s*$",line)
        if row and row.group(1)==expected[0]:
            actual=(row.group(1),normalize_name(row.group(2),expected[1]),*row.groups()[2:])
            check_fact(current,actual,seen)
    require(set(seen)==set(EXPECTED),"not all illustrative client PDF rows present in exact group")
    return {"printedDate":stamp, "facts":seen}

def xml(raw):
    require(b"<!DOCTYPE" not in raw.upper() and b"<!ENTITY" not in raw.upper(),"unexpected XML declaration")
    return ET.fromstring(raw)

def parse_xlsx(data):
    require(len(data)<=4_000_000 and data[:4]==b"PK\x03\x04","invalid or oversized XLSX")
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        infos=z.infolist();names=[x.filename for x in infos]
        require(len(names)==len(set(names)) and all(not n.startswith("/") and ".." not in n.split("/") for n in names),"unsafe workbook members")
        require(sum(x.file_size for x in infos)<=80_000_000 and z.testzip() is None,"invalid workbook size or CRC")
        require([n for n in names if re.fullmatch(r"xl/worksheets/sheet\d+\.xml",n)]==["xl/worksheets/sheet1.xml"],"unexpected workbook sheet structure")
        st=["".join(t.text or "" for t in item.findall(".//m:t",NS)) for item in xml(z.read("xl/sharedStrings.xml"))]
        rows=xml(z.read("xl/worksheets/sheet1.xml")).findall(".//m:row",NS)
        require(2<=len(rows)<=100000,"unexpected workbook rows")
        seen={}
        def fields(row):
            out={}
            for c in row.findall("m:c",NS):
                addr=c.attrib.get("r","")
                field=re.fullmatch(r"([A-M])\d+",addr)
                require(field is not None and field.group(1) not in out,"bad or duplicate workbook column")
                require(c.find("m:f",NS) is None,"unexpected formula in official client workbook")
                v=c.find("m:v",NS)
                if v is None: continue
                val=v.text or ""
                if c.attrib.get("t")=="s":
                    require(val.isdecimal() and int(val)<len(st),"invalid shared-string index")
                    val=st[int(val)]
                out[field.group(1)]=val
            return out
        require([fields(rows[0]).get(chr(65+i)) for i in range(13)]==FIELDS,"unexpected official workbook column header")
        for row in rows[1:]:
            d=fields(row);client=d.get("A");expected=EXPECTED.get(client)
            if not expected or d.get("B")!=expected[0]: continue
            require(all(k in d for k in "ABCJKLM"),"illustrative workbook row missing field")
            fact=(d["B"],normalize_name(d["C"],expected[1]),d["J"],d["K"],d["L"],d["M"])
            check_fact(client,fact,seen)
        require(set(seen)==set(EXPECTED),"not all illustrative workbook rows present in exact client")
    return {"facts":seen}


def self_test():
    page="2026 Lobbyist With Clients\nOrdered By Client Name\nPrinted On Dec 22, 2026\n"
    for i,(client,values) in enumerate(EXPECTED.items(),2):
        fid,name,start,end,method,amount=values
        page+=f"#{i}  {client}\n  {fid} {name}   public fields omitted    {start} to {end} {method} {amount}\n"
    require(set(parse_pdf_page(page)["facts"])==set(EXPECTED),"positive PDF fixture")
    def rejects(fn):
        try: fn()
        except ValueError: return
        raise AssertionError("negative control passed")
    for wrong in [page.replace("LOBBCOMP03","LOBBCOMP04"),page.replace("54009","99999"),page.replace("#1 A LifeSafer","#1 Wrong Client"),page.replace("12/31/2026","12/30/2026"),page.replace("PROSPECT","EARNED"),page.replace("Printed On","No date")]:
        rejects(lambda wrong=wrong:parse_pdf_page(wrong))
    repeated=page+page.splitlines()[-1]+"\n"
    rejects(lambda:parse_pdf_page(repeated))
    def workbook(rows):
        import xml.sax.saxutils
        esc=xml.sax.saxutils.escape
        strings=[];body=[]
        for i,r in enumerate(rows,1):
            cells=[]
            for j,v in enumerate(r):
                index=len(strings);strings.append(v);cells.append(f'<c r="{chr(65+j)}{i}" t="s"><v>{index}</v></c>')
            body.append(f'<row r="{i}">{"".join(cells)}</row>')
        prefix='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
        buf=io.BytesIO()
        with zipfile.ZipFile(buf,"w") as z:
            z.writestr("xl/sharedStrings.xml",f"<sst {prefix}>"+"".join("<si><t>"+esc(x)+"</t></si>" for x in strings)+"</sst>")
            z.writestr("xl/worksheets/sheet1.xml",f"<worksheet {prefix}><sheetData>{''.join(body)}</sheetData></worksheet>")
        return buf.getvalue()
    rows=[FIELDS]+[[client,x[0],x[1],"","","","","","",*x[2:]] for client,x in EXPECTED.items()]
    require(set(parse_xlsx(workbook(rows))["facts"])==set(EXPECTED),"positive workbook fixture")
    rejects(lambda:parse_xlsx(workbook([*rows,rows[-1]])))
    for col,replacement in [(0,"Wrong client"),(1,"99999"),(2,"Wrong person"),(9,"01/01/2026"),(10,"12/30/2026"),(11,"PAID"),(12,"LOBBCOMP04")]:
        changed=[list(row) for row in rows];changed[1][col]=replacement
        rejects(lambda:parse_xlsx(workbook(changed)))
    changed=[list(row) for row in rows];changed[0][1]="ID"
    rejects(lambda:parse_xlsx(workbook(changed)))
    print("PDF/XLSX exact-row positive and 16 negative controls passed")

if __name__=="__main__":
    kind=sys.argv[1]
    if kind=="self-test": self_test();sys.exit(0)
    data=sys.stdin.buffer.read(4_000_001 if kind=="xlsx" else 1_000_001)
    require(len(data)<= (4_000_000 if kind=="xlsx" else 1_000_000),"input too large")
    result=parse_xlsx(data) if kind=="xlsx" else parse_pdf_page(data.decode("utf8")) if kind=="pdf" else None
    require(result is not None,"unknown input")
    print(json.dumps(result,sort_keys=True))
