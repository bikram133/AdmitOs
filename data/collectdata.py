import pandas as pd

# QS World University Rankings 2027 top-100 entries as displayed on the QS TopUniversities page.
# Tied ranks mean the page contains 100 institutions but some rank numbers repeat.
data = [
(1,"Massachusetts Institute of Technology (MIT)","United States","Cambridge"),
(2,"Imperial College London","United Kingdom","London"),
(2,"Stanford University","United States","Stanford"),
(4,"University of Oxford","United Kingdom","Oxford"),
(5,"Harvard University","United States","Cambridge"),
(6,"University of Cambridge","United Kingdom","Cambridge"),
(7,"California Institute of Technology (Caltech)","United States","Pasadena"),
(8,"ETH Zurich","Switzerland","Zurich"),
(8,"UCL (University College London)","United Kingdom","London"),
(10,"National University of Singapore (NUS)","Singapore","Singapore"),
(11,"The University of Hong Kong","Hong Kong SAR, China","Hong Kong"),
(12,"Nanyang Technological University (NTU Singapore)","Singapore","Singapore"),
(13,"Peking University","China","Beijing"),
(14,"Tsinghua University","China","Beijing"),
(15,"University of Pennsylvania","United States","Philadelphia"),
(16,"Cornell University","United States","Ithaca"),
(16,"Yale University","United States","New Haven"),
(18,"The Chinese University of Hong Kong (CUHK)","Hong Kong SAR, China","Hong Kong"),
(19,"The University of New South Wales (UNSW Sydney)","Australia","Sydney"),
(20,"Johns Hopkins University","United States","Baltimore"),
(20,"University of California, Berkeley","United States","Berkeley"),
(22,"EPFL – École polytechnique fédérale de Lausanne","Switzerland","Lausanne"),
(22,"The University of Melbourne","Australia","Melbourne"),
(24,"University of Chicago","United States","Chicago"),
(25,"Technical University of Munich","Germany","Munich"),
(26,"Fudan University","China","Shanghai"),
(27,"Princeton University","United States","Princeton"),
(28,"The University of Sydney","Australia","Sydney"),
(29,"Australian National University (ANU)","Australia","Canberra"),
(30,"McGill University","Canada","Montreal"),
(31,"Monash University","Australia","Melbourne"),
(32,"University of Toronto","Canada","Toronto"),
(33,"The Hong Kong University of Science and Technology","Hong Kong SAR, China","Hong Kong"),
(34,"Université PSL","France","Paris"),
(35,"The University of Edinburgh","United Kingdom","Edinburgh"),
(36,"Shanghai Jiao Tong University","China","Shanghai"),
(37,"King's College London","United Kingdom","London"),
(38,"Seoul National University","South Korea","Seoul"),
(39,"The University of Tokyo","Japan","Tokyo"),
(40,"The University of Manchester","United Kingdom","Manchester"),
(40,"The University of Queensland","Australia","Brisbane"),
(42,"Yonsei University","South Korea","Seoul"),
(43,"Columbia University","United States","New York"),
(43,"Institut Polytechnique de Paris","France","Paris"),
(45,"Northwestern University","United States","Evanston"),
(45,"University of British Columbia","Canada","Vancouver"),
(47,"Zhejiang University","China","Hangzhou"),
(48,"Delft University of Technology","Netherlands","Delft"),
(49,"University of California, Los Angeles (UCLA)","United States","Los Angeles"),
(50,"The Hong Kong Polytechnic University","Hong Kong SAR, China","Hong Kong"),
(51,"University of Michigan-Ann Arbor","United States","Ann Arbor"),
(52,"City University of Hong Kong","Hong Kong SAR, China","Hong Kong"),
(52,"Korea University","South Korea","Seoul"),
(54,"National Taiwan University","Taiwan","Taipei"),
(55,"Carnegie Mellon University","United States","Pittsburgh"),
(56,"Universiti Malaya","Malaysia","Kuala Lumpur"),
(57,"University of Bristol","United Kingdom","Bristol"),
(58,"New York University (NYU)","United States","New York"),
(59,"KU Leuven","Belgium","Leuven"),
(60,"University of Amsterdam","Netherlands","Amsterdam"),
(61,"Ludwig-Maximilians-Universität München (LMU Munich)","Germany","Munich"),
(62,"London School of Economics and Political Science (LSE)","United Kingdom","London"),
(63,"King Fahd University of Petroleum & Minerals (KFUPM)","Saudi Arabia","Dhahran"),
(64,"Kyoto University","Japan","Kyoto"),
(65,"KAIST","South Korea","Daejeon"),
(66,"Brown University","United States","Providence"),
(67,"The University of Auckland","New Zealand","Auckland"),
(68,"University of Warwick","United Kingdom","Coventry"),
(68,"University of Birmingham","United Kingdom","Birmingham"),
(70,"Duke University","United States","Durham"),
(71,"Lund University","Sweden","Lund"),
(72,"University of Texas at Austin","United States","Austin"),
(73,"Sorbonne University","France","Paris"),
(74,"University of Illinois Urbana-Champaign","United States","Champaign"),
(75,"Trinity College Dublin","Ireland","Dublin"),
(76,"Université Paris-Saclay","France","Gif-sur-Yvette"),
(77,"The University of Western Australia","Australia","Perth"),
(77,"University of Leeds","United Kingdom","Leeds"),
(79,"Adelaide University","Australia","Adelaide"),
(80,"University of Glasgow","United Kingdom","Glasgow"),
(81,"University of California, San Diego (UCSD)","United States","San Diego"),
(82,"KTH Royal Institute of Technology","Sweden","Stockholm"),
(82,"The University of Sheffield","United Kingdom","Sheffield"),
(84,"Universidad de Buenos Aires","Argentina","Buenos Aires"),
(85,"Durham University","United Kingdom","Durham"),
(86,"Heidelberg University","Germany","Heidelberg"),
(87,"Politecnico di Milano","Italy","Milan"),
(87,"University of Technology Sydney (UTS)","Australia","Sydney"),
(87,"Uppsala University","Sweden","Uppsala"),
(90,"Nanjing University","China","Nanjing"),
(90,"University of Copenhagen","Denmark","Copenhagen"),
(92,"Pennsylvania State University","United States","University Park"),
(92,"University of Washington","United States","Seattle"),
(94,"Boston University","United States","Boston"),
(95,"The University of Osaka","Japan","Osaka"),
(96,"University of Alberta","Canada","Edmonton"),
(97,"Institute of Science Tokyo","Japan","Tokyo"),
(98,"University of Nottingham","United Kingdom","Nottingham"),
(98,"Freie Universität Berlin","Germany","Berlin"),
(100,"University of Zurich","Switzerland","Zurich"),

]

assert len(data) == 100, len(data)

# Main website roots; the admissions URL is intentionally not guessed for every institution.
domains = {
"Massachusetts Institute of Technology (MIT)":"https://www.mit.edu",
"Imperial College London":"https://www.imperial.ac.uk",
"Stanford University":"https://www.stanford.edu",
"University of Oxford":"https://www.ox.ac.uk",
"Harvard University":"https://www.harvard.edu",
"University of Cambridge":"https://www.cam.ac.uk",
"California Institute of Technology (Caltech)":"https://www.caltech.edu",
"ETH Zurich":"https://ethz.ch",
"UCL (University College London)":"https://www.ucl.ac.uk",
"National University of Singapore (NUS)":"https://www.nus.edu.sg",
"The University of Hong Kong":"https://www.hku.hk",
"Nanyang Technological University (NTU Singapore)":"https://www.ntu.edu.sg",
"Peking University":"https://english.pku.edu.cn",
"Tsinghua University":"https://www.tsinghua.edu.cn/en",
"University of Pennsylvania":"https://www.upenn.edu",
"Cornell University":"https://www.cornell.edu",
"Yale University":"https://www.yale.edu",
"The Chinese University of Hong Kong (CUHK)":"https://www.cuhk.edu.hk",
"The University of New South Wales (UNSW Sydney)":"https://www.unsw.edu.au",
"Johns Hopkins University":"https://www.jhu.edu",
"University of California, Berkeley":"https://www.berkeley.edu",
"EPFL – École polytechnique fédérale de Lausanne":"https://www.epfl.ch",
"The University of Melbourne":"https://www.unimelb.edu.au",
"University of Chicago":"https://www.uchicago.edu",
"Technical University of Munich":"https://www.tum.de",
"Fudan University":"https://www.fudan.edu.cn/en",
"Princeton University":"https://www.princeton.edu",
"The University of Sydney":"https://www.sydney.edu.au",
"Australian National University (ANU)":"https://www.anu.edu.au",
"McGill University":"https://www.mcgill.ca",
"Monash University":"https://www.monash.edu",
"University of Toronto":"https://www.utoronto.ca",
"The Hong Kong University of Science and Technology":"https://www.hkust.edu.hk",
"Université PSL":"https://psl.eu/en",
"The University of Edinburgh":"https://www.ed.ac.uk",
"Shanghai Jiao Tong University":"https://en.sjtu.edu.cn",
"King's College London":"https://www.kcl.ac.uk",
"Seoul National University":"https://en.snu.ac.kr",
"The University of Tokyo":"https://www.u-tokyo.ac.jp/en",
"The University of Manchester":"https://www.manchester.ac.uk",
"The University of Queensland":"https://www.uq.edu.au",
"Yonsei University":"https://www.yonsei.ac.kr/en_sc",
"Columbia University":"https://www.columbia.edu",
"Institut Polytechnique de Paris":"https://www.ip-paris.fr/en",
"Northwestern University":"https://www.northwestern.edu",
"University of British Columbia":"https://www.ubc.ca",
"Zhejiang University":"https://www.zju.edu.cn/english",
"Delft University of Technology":"https://www.tudelft.nl/en",
"University of California, Los Angeles (UCLA)":"https://www.ucla.edu",
"The Hong Kong Polytechnic University":"https://www.polyu.edu.hk",
"University of Michigan-Ann Arbor":"https://umich.edu",
"City University of Hong Kong":"https://www.cityu.edu.hk",
"Korea University":"https://www.korea.edu",
"National Taiwan University":"https://www.ntu.edu.tw/english",
"Carnegie Mellon University":"https://www.cmu.edu",
"Universiti Malaya":"https://www.um.edu.my",
"University of Bristol":"https://www.bristol.ac.uk",
"New York University (NYU)":"https://www.nyu.edu",
"KU Leuven":"https://www.kuleuven.be/english",
"University of Amsterdam":"https://www.uva.nl/en",
"Ludwig-Maximilians-Universität München (LMU Munich)":"https://www.lmu.de/en",
"London School of Economics and Political Science (LSE)":"https://www.lse.ac.uk",
"King Fahd University of Petroleum & Minerals (KFUPM)":"https://www.kfupm.edu.sa",
"Kyoto University":"https://www.kyoto-u.ac.jp/en",
"KAIST":"https://www.kaist.ac.kr/en",
"Brown University":"https://www.brown.edu",
"The University of Auckland":"https://www.auckland.ac.nz",
"University of Warwick":"https://warwick.ac.uk",
"University of Birmingham":"https://www.birmingham.ac.uk",
"Duke University":"https://duke.edu",
"Lund University":"https://www.lunduniversity.lu.se",
"University of Texas at Austin":"https://www.utexas.edu",
"Sorbonne University":"https://www.sorbonne-universite.fr/en",
"University of Illinois Urbana-Champaign":"https://illinois.edu",
"Trinity College Dublin":"https://www.tcd.ie",
"Université Paris-Saclay":"https://www.universite-paris-saclay.fr/en",
"The University of Western Australia":"https://www.uwa.edu.au",
"University of Leeds":"https://www.leeds.ac.uk",
"Adelaide University":"https://adelaideuni.edu.au",
"University of Glasgow":"https://www.gla.ac.uk",
"University of California, San Diego (UCSD)":"https://ucsd.edu",
"KTH Royal Institute of Technology":"https://www.kth.se/en",
"The University of Sheffield":"https://www.sheffield.ac.uk",
"Universidad de Buenos Aires":"https://www.uba.ar",
"Durham University":"https://www.durham.ac.uk",
"Heidelberg University":"https://www.uni-heidelberg.de/en",
"Politecnico di Milano":"https://www.polimi.it/en",
"University of Technology Sydney (UTS)":"https://www.uts.edu.au",
"Uppsala University":"https://www.uu.se/en",
"Nanjing University":"https://www.nju.edu.cn/en",
"University of Copenhagen":"https://www.ku.dk/english",
"Pennsylvania State University":"https://www.psu.edu",
"University of Washington":"https://www.washington.edu",
"Boston University":"https://www.bu.edu",
"The University of Osaka":"https://www.osaka-u.ac.jp/en",
"University of Alberta":"https://www.ualberta.ca",
"Institute of Science Tokyo":"https://www.isct.ac.jp/en",
"University of Nottingham":"https://www.nottingham.ac.uk",
"Freie Universität Berlin":"https://www.fu-berlin.de/en",
"University of Zurich":"https://www.uzh.ch/en",
"Purdue University":"https://www.purdue.edu",
"University College Dublin":"https://www.ucd.ie",
}

# A few current-cycle deadline facts supported by official pages retrieved in this research.
confirmed = {
    "University of British Columbia": ("2027-01-15", "General undergraduate application deadline", "Official page states deadline for 2027/28 Winter Session; international scholarship deadline was earlier.", "https://you.ubc.ca/applying-ubc/dates-deadlines/"),
    "University of Toronto": ("2027-01-15", "General international undergraduate application deadline", "Official 2027-28 international bulletin; some programs/supplementary items have earlier dates.", "https://preu.utoronto.ca/wp-content/uploads/2027-28-International-UAB.pdf"),
    "UCL (University College London)": ("2027-01-13", "UCAS equal-consideration deadline for most courses", "Medicine has an earlier October deadline; course-specific rules apply.", "https://www.ucl.ac.uk/study/prospective-students/undergraduate/how-apply/guidance-international-applicants"),
    "University of Bristol": ("2027-01-13", "UCAS equal-consideration deadline", "Course-specific and international final deadlines can differ.", "https://www.bristol.ac.uk/study/undergraduate/apply/international/"),
    "University of Colorado Boulder": ("2027-01-15", "Fall 2027 first-year Regular Decision", "Official international admissions page lists Jan 15 Regular Decision.", "https://www.colorado.edu/admissions/process/international/apply"),
    "Tsinghua University": ("2027-02-28", "Second round for specified 2027 undergraduate programmes", "Not a university-wide deadline; applies to the named second-round programmes shown on Tsinghua's admissions page.", "https://international.join-tsinghua.edu.cn/"),
}

rows = []
for rank, name, country, city in data:
    if name in confirmed:
        deadline, dtype, note, source = confirmed[name]
        status = "Officially listed - scope limited; recheck programme"
    else:
        deadline = ""
        dtype = "Not standardized"
        note = "No single university-wide date. Check the exact degree, applicant category, intake and scholarship separately."
        source = domains.get(name, "")
        status = "Not verified for 2027 entry"
    rows.append({
        "qs_world_rank_2027": rank,
        "university": name,
        "country_or_territory": country,
        "city": city,
        "entry_cycle": "2027 entry / 2027-28 academic year (where applicable)",
        "application_deadline": deadline,
        "deadline_type": dtype,
        "deadline_status": status,
        "application_route": "See official admissions website; route varies by country and applicant type",
        "official_university_website": domains.get(name, ""),
        "official_admissions_or_deadline_source": source,
        "verification_notes": note,
        "last_checked": "2026-12-25"
    })

df = pd.DataFrame(rows)

# Create CSV and XLSX with a data dictionary / usage notes.
csv_path = "/home/bikram-wagle/Documents/AdmitUS/data/qs_top_100_universities_2027_admissions_starter.csv"
xlsx_path = "/home/bikram-wagle/Documents/AdmitUS/data/qs_top_100_universities_2027_admissions_starter.xlsx"
df.to_csv(csv_path, index=False, encoding="utf-8-sig")

readme = pd.DataFrame({
    "Field": [
        "Ranking basis", "Coverage", "Important deadline warning", "Blank application_deadline",
        "Confirmed dates", "Scholarship deadlines", "Data maintenance recommendation"
    ],
    "Explanation": [
        "QS World University Rankings 2027 top-100 list as displayed on QS TopUniversities.",
        "100 institutions; tied rank values are preserved exactly as displayed.",
        "A university rarely has one universal deadline. Deadlines vary by degree, intake, applicant type, campus, application round and funding scheme.",
        "A blank date means no universal 2027 deadline was confirmed in this starter dataset. It does not mean applications are closed or that no deadline exists.",
        "Only selected dates with a current official source are populated. Recheck the official page before publishing or relying on a date.",
        "Scholarship deadlines are separate from admission deadlines and are not inferred here.",
        "Store deadlines in a separate table with program_id, intake, applicant_type, round, deadline_timezone, source_url, last_verified_at and verification_status."
    ]
})
with pd.ExcelWriter("/home/bikram-wagle/Documents/AdmitUS/data/qs_top_100_universities_2027_admissions_starter.xlsx", engine="openpyxl") as writer:
    df.to_excel(writer, index=False, sheet_name="Top 100 Universities")
    readme.to_excel(writer, index=False, sheet_name="Read Me")
    ws = writer["Top 100 Universities"]
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions
    for col in ws.columns:
        max_len = min(max(len(str(cell.value or "")) for cell in col) + 2, 65)
        ws.column_dimensions[col[0].column_letter].width = max(14, max_len)
    ws2 = writer["Read Me"]
    ws2.column_dimensions["A"].width = 34
    ws2.column_dimensions["B"].width = 110
    ws2.freeze_panes = "A2"

print(f"Created {len(df)} university records.")
print(csv_path)
print(xlsx_path)
print(df[['qs_world_rank_2027','university','country_or_territory','application_deadline','deadline_status']].head(12).to_string(index=False))
