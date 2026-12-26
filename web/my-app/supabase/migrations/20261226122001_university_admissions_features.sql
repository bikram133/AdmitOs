-- Refresh the QS 2026 dataset while keeping university IDs referenced by applications.
ALTER TABLE public.universities
  ADD COLUMN IF NOT EXISTS acceptance_rate_display text NOT NULL DEFAULT '0',
  ADD COLUMN IF NOT EXISTS application_link text,
  ADD COLUMN IF NOT EXISTS avg_gpa_admitted numeric(4, 2) NOT NULL DEFAULT 0
    CHECK (avg_gpa_admitted >= 0 AND avg_gpa_admitted <= 4),
  ADD COLUMN IF NOT EXISTS avg_sat_admitted integer NOT NULL DEFAULT 0
    CHECK (avg_sat_admitted >= 0 AND avg_sat_admitted <= 1600),
  ADD COLUMN IF NOT EXISTS tuition_per_year_usd text NOT NULL DEFAULT '0',
  ADD COLUMN IF NOT EXISTS employment_rate numeric(5, 2) NOT NULL DEFAULT 0
    CHECK (employment_rate >= 0 AND employment_rate <= 100);

ALTER TABLE public.universities
  ALTER COLUMN acceptance_rate SET DEFAULT 0;

UPDATE public.universities AS university
SET qs_world_rank = incoming.qs_rank,
    qs_rank_year = 2026,
    acceptance_rate = incoming.acceptance_rate,
    acceptance_rate_display = incoming.acceptance_rate_display,
    application_link = incoming.application_link,
    website = incoming.application_link,
    avg_gpa_admitted = incoming.avg_gpa_admitted,
    avg_sat_admitted = incoming.avg_sat_admitted,
    tuition_per_year_usd = incoming.tuition_per_year_usd,
    employment_rate = incoming.employment_rate
FROM (
  VALUES
    (1, 'Massachusetts Institute of Technology (MIT)', 'United States', 4.6, '4.6%', 'https://apply.mit.edu/apply/', 4.0, 1560, '$66,720', 0),
    (2, 'Imperial College London', 'United Kingdom', 20.6, '20.6%*', 'https://www.imperial.ac.uk/study/apply/', 0, 0, '$58,784–62,721', 0),
    (3, 'Stanford University', 'United States', 3.8, '3.8%', 'https://admission.stanford.edu/apply/', 4.0, 1560, '$67,731', 0),
    (4, 'University of Oxford', 'United Kingdom', 9.6, '9.6%*', 'https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford', 0, 0, '$49,048–82,429', 0),
    (5, 'Harvard University', 'United States', 3.7, '3.7%', 'https://college.harvard.edu/admissions/apply', 4.0, 1550, '$62,226', 0),
    (6, 'University of Cambridge', 'United Kingdom', 14.3, '14.3%*', 'https://www.undergraduate.study.cam.ac.uk/apply', 0, 0, '$40,412–61,503', 0),
    (7, 'ETH Zurich', 'Switzerland', 0, '0', 'https://ethz.ch/en/studies/registration-application.html', 0, 0, '$5,241', 0),
    (8, 'National University of Singapore (NUS)', 'Singapore', 0, '0', 'https://nus.edu.sg/oam/apply-to-nus', 0, 0, '$25,700–34,200', 0),
    (9, 'UCL (University College London)', 'United Kingdom', 47.4, '47.4%*', 'https://www.ucl.ac.uk/prospective-students/undergraduate/how-apply', 0, 0, '$52,224–56,029', 0),
    (10, 'California Institute of Technology (Caltech)', 'United States', 2.57, '2.57%', 'https://www.caltech.edu/admissions/apply', 4.0, 1560, '$68,574', 0),
    (11, 'The University of Hong Kong', 'Hong Kong SAR, China', 0, '0', 'https://www.hku.hk/admission/', 0, 0, '$31,936–35,768', 0),
    (12, 'Nanyang Technological University (NTU Singapore)', 'Singapore', 0, '0', 'https://www.ntu.edu.sg/admissions', 0, 0, '$28,183–35,355', 0),
    (13, 'University of Chicago', 'United States', 4.48, '4.48%', 'https://collegeadmissions.uchicago.edu/apply', 3.95, 1540, '$69,000–71,325', 0),
    (14, 'Peking University', 'China', 0, '0', 'https://www.pku.edu.cn/', 0, 0, '$3,907–4,508', 0),
    (15, 'University of Pennsylvania', 'United States', 5.4, '5.4%', 'https://admissions.upenn.edu/admissions-and-financial-aid/apply', 3.9, 1530, '$65,670', 0),
    (16, 'Cornell University', 'United States', 8.41, '8.41%', 'https://admissions.cornell.edu/apply', 3.9, 1520, '$73,946', 0),
    (17, 'Tsinghua University', 'China', 0, '0', 'https://www.tsinghua.edu.cn/en/', 0, 0, '$3,907–4,508', 0),
    (18, 'University of California, Berkeley (UCB)', 'United States', 11.4, '11.4%', 'https://admissions.berkeley.edu/apply-to-berkeley/', 3.97, 1540, '$53,472', 0),
    (19, 'The University of Melbourne', 'Australia', 0, '0', 'https://study.unimelb.edu.au/how-to-apply', 0, 0, '$32,222–38,629', 0),
    (20, 'The University of New South Wales (UNSW)', 'Australia', 0, '0', 'https://www.unsw.edu.au/study/how-to-apply', 0, 0, '$33,129–44,012', 0),
    (21, 'Yale University', 'United States', 4.75, '4.75%', 'https://admissions.yale.edu/apply', 3.9, 1540, '$72,500', 0),
    (22, 'École Polytechnique Fédérale de Lausanne (EPFL)', 'Switzerland', 0, '0', 'https://www.epfl.ch/education/admission/', 0, 0, '$5,241', 0),
    (23, 'Technical University of Munich', 'Germany', 0, '0', 'https://www.tum.de/en/studies/application', 0, 0, '$5,040–7,451', 0),
    (24, 'Johns Hopkins University', 'United States', 6.1, '6.1%', 'https://apply.jhu.edu/', 3.9, 1530, '$68,670', 0),
    (25, 'Princeton University', 'United States', 4.42, '4.42%', 'https://admission.princeton.edu/apply', 3.94, 1525, '$71,200', 0),
    (26, 'The University of Sydney', 'Australia', 0, '0', 'https://www.sydney.edu.au/study/how-to-apply.html', 0, 0, '$36,743–42,412', 0),
    (27, 'McGill University', 'Canada', 47.5, '47.5%', 'https://www.mcgill.ca/undergraduate-admissions/apply', 0, 0, '$37,909–50,325', 0),
    (28, 'PSL University', 'France', 4, '4%', 'https://www.psl.eu/en/education/admissions', 0, 0, '$21,366', 0),
    (29, 'University of Toronto', 'Canada', 0, '0', 'https://futurestudents.utoronto.ca/apply', 0, 0, '$48,263–53,191', 0),
    (30, 'Fudan University', 'China', 0, '0', 'https://www.fudan.edu.cn/en/', 0, 0, '$3,456–21,039', 0),
    (31, 'King''s College London (KCL)', 'United Kingdom', 58.9, '58.9%*', 'https://www.kcl.ac.uk/study/undergraduate/apply', 0, 0, '$40,349–56,291', 0),
    (32, 'Australian National University (ANU)', 'Australia', 0, '0', 'https://www.anu.edu.au/study/apply', 0, 0, '$34,123–38,437', 0),
    (33, 'The Chinese University of Hong Kong (CUHK)', 'Hong Kong SAR, China', 0, '0', 'https://www.cuhk.edu.hk/admission/', 0, 0, '$29,381', 0),
    (34, 'University of Edinburgh', 'United Kingdom', 60, '60%*', 'https://www.ed.ac.uk/studying/undergraduate/applying', 0, 0, '$36,740–51,043', 0),
    (35, 'The University of Manchester', 'United Kingdom', 69.8, '69.8%*', 'https://www.manchester.ac.uk/study/undergraduate/applications/', 0, 0, '$38,315–52,092', 0),
    (36, 'Monash University', 'Australia', 0, '0', 'https://www.monash.edu/study/apply', 0, 0, '$38,400–39,000', 0),
    (37, 'The University of Tokyo', 'Japan', 0, '0', 'https://www.u-tokyo.ac.jp/en/prospective-students/', 0, 0, '$4,030', 0),
    (38, 'Columbia University', 'United States', 4.29, '4.29%', 'https://undergrad.admissions.columbia.edu/apply', 3.9, 1530, '$70,170–71,170', 0),
    (39, 'Seoul National University', 'South Korea', 16, '16%', 'https://admission.snu.ac.kr/', 0, 0, '$3,659–4,492', 0),
    (40, 'University of British Columbia (UBC)', 'Canada', 60, '60%', 'https://you.ubc.ca/applying-ubc/', 0, 0, '$36,175–46,809', 0),
    (41, 'Institut Polytechnique de Paris', 'France', 14, '14%', 'https://www.ip-paris.fr/en/education/admissions', 0, 0, '$21,476', 0),
    (42, 'Northwestern University', 'United States', 7.47, '7.47%', 'https://admissions.northwestern.edu/apply/', 3.9, 1530, '$71,802', 0),
    (43, 'The University of Queensland', 'Australia', 0, '0', 'https://study.uq.edu.au/admissions/how-to-apply', 0, 0, '$32,062–40,646', 0),
    (44, 'The Hong Kong University of Science and Technology (HKUST)', 'Hong Kong SAR, China', 0, '0', 'https://join.hkust.edu.hk/apply', 0, 0, '$33,213', 0),
    (45, 'University of Michigan-Ann Arbor', 'United States', 16.42, '16.42%', 'https://admissions.umich.edu/apply', 3.9, 1470, '$67,096–68,224', 0),
    (46, 'University of California, Los Angeles (UCLA)', 'United States', 10.8, '10.8%', 'https://admission.ucla.edu/apply', 3.99, 1550, '$55,700', 0),
    (47, 'Delft University of Technology', 'Netherlands', 0, '0', 'https://www.tudelft.nl/en/education/admission-and-application', 0, 0, '$22,531', 0),
    (48, 'Shanghai Jiao Tong University', 'China', 0, '0', 'https://en.sjtu.edu.cn/admission/', 0, 0, '$7,514', 0),
    (49, 'Zhejiang University', 'China', 0, '0', 'https://www.zju.edu.cn/english/', 0, 0, '$3,000–4,400', 0),
    (50, 'Yonsei University', 'South Korea', 0, '0', 'https://admission.yonsei.ac.kr/', 0, 0, '$12,449', 0),
    (51, 'University of Bristol', 'United Kingdom', 75.4, '75.4%*', 'https://www.bristol.ac.uk/study/undergraduate/apply/', 0, 0, '$38,446–45,532', 0),
    (52, 'Carnegie Mellon University', 'United States', 11.7, '11.7%', 'https://www.cmu.edu/admission/apply', 3.9, 1520, '$69,702', 0),
    (53, 'The University of Amsterdam', 'Netherlands', 0, '0', 'https://www.uva.nl/en/education/bachelor-s/application-and-admission', 0, 0, '$17,235–37,802', 0),
    (54, 'The Hong Kong Polytechnic University', 'Hong Kong SAR, China', 0, '0', 'https://www.polyu.edu.hk/study/', 0, 0, '$30,658', 0),
    (55, 'New York University (NYU)', 'United States', 7.7, '7.7%', 'https://www.nyu.edu/admissions/undergraduate-admissions/apply.html', 3.8, 1480, '$68,576–70,464', 0),
    (56, 'London School of Economics (LSE)', 'United Kingdom', 14.8, '14.8%*', 'https://www.lse.ac.uk/study-at-lse/Undergraduate/How-to-apply', 0, 0, '$39,889–54,979', 0),
    (57, 'Kyoto University', 'Japan', 0, '0', 'https://www.kyoto-u.ac.jp/en/education-campus/admissions', 0, 0, '$3,358', 0),
    (58, 'Ludwig-Maximilians-Universität München (LMU)', 'Germany', 0, '0', 'https://www.lmu.de/en/study/application-and-enrolment/', 0, 0, 'Free', 0),
    (59, 'Universiti Malaya (UM)', 'Malaysia', 0, '0', 'https://um.edu.my/', 0, 0, '$3,500+ / yr', 0),
    (60, 'KU Leuven', 'Belgium', 0, '0', 'https://www.kuleuven.be/english/education/admission', 0, 0, '$9,313–10,402', 0),
    (61, 'Korea University', 'South Korea', 0, '0', 'https://kuadmission.korea.ac.kr/', 0, 0, '$8,690–11,536', 0),
    (62, 'Duke University', 'United States', 4.7, '4.7%', 'https://admissions.duke.edu/apply/', 3.9, 1540, '$73,740', 0),
    (63, 'City University of Hong Kong', 'Hong Kong SAR, China', 0, '0', 'https://www.cityu.edu.hk/admo/', 0, 0, '$21,716–24,271', 0),
    (64, 'National Taiwan University (NTU)', 'Taiwan', 0, '0', 'https://www.ntu.edu.tw/english/admission.html', 0, 0, '$3,061–3,767', 0),
    (65, 'The University of Auckland', 'New Zealand', 0, '0', 'https://www.auckland.ac.nz/en/study/applications-and-admissions.html', 0, 0, '$23,151–33,386', 0),
    (66, 'University of California, San Diego (UCSD)', 'United States', 27.2, '27.2%', 'https://admissions.ucsd.edu/apply/', 3.9, 1450, '$53,472', 0),
    (67, 'King Fahd University of Petroleum & Minerals', 'Saudi Arabia', 0, '0', 'https://www.kfupm.edu.sa/admissions', 0, 0, '$0–5,333', 0),
    (68, 'University of Texas at Austin', 'United States', 22.2, '22.2%', 'https://admissions.utexas.edu/apply/', 3.8, 1370, '$42,554–51,106', 0),
    (69, 'Brown University', 'United States', 5.65, '5.65%', 'https://admission.brown.edu/apply', 3.9, 1540, '$74,568', 0),
    (70, 'Université Paris-Saclay', 'France', 0, '0', 'https://www.universite-paris-saclay.fr/en/admissions', 0, 0, '$3,180', 0),
    (71, 'University of Illinois at Urbana-Champaign', 'United States', 38.1, '38.1%', 'https://admissions.illinois.edu/Apply', 3.8, 1420, '$38,576–47,800', 0),
    (72, 'Lund University', 'Sweden', 0, '0', 'https://www.lunduniversity.lu.se/admissions', 0, 0, '$12,709–20,041', 0),
    (73, 'Sorbonne University', 'France', 0, '0', 'https://www.sorbonne-universite.fr/en/admissions', 0, 0, '$3,180', 0),
    (74, 'The University of Warwick', 'United Kingdom', 81.3, '81.3%*', 'https://warwick.ac.uk/study/undergraduate/apply/', 0, 0, '$48,956', 0),
    (75, 'Trinity College Dublin', 'Ireland', 0, '0', 'https://www.tcd.ie/study/apply/', 0, 0, '$25,475–33,364', 0),
    (76, 'University of Birmingham', 'United Kingdom', 79.7, '79.7%*', 'https://www.birmingham.ac.uk/study/undergraduate/apply', 0, 0, '$34,405–43,695', 0),
    (77, 'The University of Western Australia', 'Australia', 0, '0', 'https://www.uwa.edu.au/study/how-to-apply', 0, 0, '$29,675–37,477', 0),
    (78, 'KTH Royal Institute of Technology', 'Sweden', 0, '0', 'https://www.kth.se/en/studies/how-to-apply', 0, 0, '$28,000–32,000', 0),
    (79, 'University of Glasgow', 'United Kingdom', 80.3, '80.3%*', 'https://www.gla.ac.uk/study/undergraduate/apply/', 0, 0, '$37,101–44,230', 0),
    (80, 'Ruprecht-Karls-Universität Heidelberg', 'Germany', 0, '0', 'https://www.uni-heidelberg.de/en/study/application', 0, 0, '$3,287', 0),
    (81, 'University of Washington', 'United States', 41.75, '41.75%', 'https://admit.washington.edu/apply/', 3.8, 1400, '$44,580', 0),
    (82, 'Adelaide University', 'Australia', 0, '0', 'https://www.adelaide.edu.au/study/how-to-apply', 0, 0, '$30,075–38,077', 0),
    (83, 'Pennsylvania State University', 'United States', 55.3, '55.3%', 'https://admissions.psu.edu/apply/', 3.6, 1300, '$46,356', 0),
    (84, 'Universidad de Buenos Aires', 'Argentina', 0, '0', 'https://www.uba.ar/', 0, 0, 'Free', 0),
    (85, 'Tokyo Institute of Technology (Institute of Science Tokyo)', 'Japan', 0, '0', 'https://www.isct.ac.jp/en/', 0, 0, '$3,983', 0),
    (86, 'University of Leeds', 'United Kingdom', 67.8, '67.8%*', 'https://www.leeds.ac.uk/study/undergraduate/apply', 0, 0, '$35,822–44,351', 0),
    (87, 'University of Southampton', 'United Kingdom', 81.4, '81.4%*', 'https://www.southampton.ac.uk/study/undergraduate/apply', 0, 0, '$37,134–44,744', 0),
    (88, 'Boston University', 'United States', 12.8, '12.8%', 'https://www.bu.edu/admissions/apply/', 3.8, 1440, '$73,024', 0),
    (89, 'Freie Universität Berlin', 'Germany', 0, '0', 'https://www.fu-berlin.de/en/studium/bewerbung/', 0, 0, 'Free', 0),
    (90, 'Purdue University', 'United States', 43.4, '43.4%', 'https://admissions.purdue.edu/apply/', 3.7, 1330, '$32,104–36,154', 0),
    (91, 'The University of Osaka', 'Japan', 0, '0', 'https://www.osaka-u.ac.jp/en/admissions', 0, 0, '$3,358', 0),
    (92, 'The University of Sheffield', 'United Kingdom', 76.5, '76.5%*', 'https://www.sheffield.ac.uk/undergraduate/apply', 0, 0, '$31,242–42,120', 0),
    (93, 'Uppsala University', 'Sweden', 0, '0', 'https://www.uu.se/en/study/apply', 0, 0, '$9,678–17,597', 0),
    (94, 'Durham University', 'United Kingdom', 84, '84%*', 'https://www.durham.ac.uk/study/undergraduate/apply/', 0, 0, '$37,921–43,629', 0),
    (95, 'University of Alberta', 'Canada', 0, '0', 'https://www.ualberta.ca/admissions/undergraduate/apply/index.html', 0, 0, '$20,709–28,943', 0),
    (96, 'University of Technology Sydney', 'Australia', 0, '0', 'https://www.uts.edu.au/study/apply', 0, 0, '$30,595–38,170', 0),
    (97, 'The University of Nottingham', 'United Kingdom', 66.7, '66.7%*', 'https://www.nottingham.ac.uk/study/undergraduate/apply/', 0, 0, '$34,378–43,957', 0),
    (98, 'Karlsruhe Institute of Technology (KIT)', 'Germany', 0, '0', 'https://www.kit.edu/study/application.php', 0, 0, '$3,287', 0),
    (99, 'Politecnico di Milano', 'Italy', 0, '0', 'https://www.polimi.it/en/prospective-students/how-to-apply', 0, 0, '$4,320', 0),
    (100, 'University of Zurich (UZH)', 'Switzerland', 0, '0', 'https://www.uzh.ch/en/studies/application.html', 0, 0, '$2,920', 0)
) AS incoming(
  qs_rank, name, country, acceptance_rate, acceptance_rate_display,
  application_link, avg_gpa_admitted, avg_sat_admitted,
  tuition_per_year_usd, employment_rate
)
WHERE university.qs_world_rank = incoming.qs_rank
  AND university.name = incoming.name
  AND university.country = incoming.country;

DO $$
BEGIN
  IF (
    SELECT count(*)
    FROM public.universities
    WHERE qs_rank_year = 2026 AND application_link IS NOT NULL
  ) <> 100 THEN
    RAISE EXCEPTION 'Expected exactly 100 refreshed QS 2026 universities';
  END IF;
END;
$$;
