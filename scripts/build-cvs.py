#!/usr/bin/env python3
"""Build the two downloadable CVs from the portfolio's current public content."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether

ROOT=Path(__file__).resolve().parents[1]
read=lambda name:json.loads((ROOT/'content'/f'{name}.json').read_text())
profile,education,publications,projects=map(read,['profile','education','publications','projects'])
INK=colors.HexColor('#161b1d');MUTED=colors.HexColor('#526064');BLUE=colors.HexColor('#277fae')
ST={
 'name':ParagraphStyle('name',fontName='Helvetica-Bold',fontSize=24,leading=27,textColor=INK,spaceAfter=5),
 'subtitle':ParagraphStyle('subtitle',fontName='Helvetica',fontSize=10.4,leading=14,textColor=MUTED,spaceAfter=7),
 'section':ParagraphStyle('section',fontName='Helvetica-Bold',fontSize=10.5,leading=13,textColor=INK,spaceBefore=12,spaceAfter=6,keepWithNext=True),
 'title':ParagraphStyle('title',fontName='Helvetica-Bold',fontSize=10.2,leading=13.5,textColor=INK,spaceAfter=3,keepWithNext=True),
 'body':ParagraphStyle('body',fontName='Helvetica',fontSize=10,leading=13.5,textColor=INK,spaceAfter=6),
 'small':ParagraphStyle('small',fontName='Helvetica',fontSize=9,leading=12,textColor=MUTED,spaceAfter=6),
 'bullet':ParagraphStyle('bullet',fontName='Helvetica',fontSize=10,leading=13.4,textColor=INK,leftIndent=10,firstLineIndent=-8,spaceAfter=4),
 'citation':ParagraphStyle('citation',fontName='Helvetica',fontSize=9.5,leading=12.6,textColor=INK,spaceAfter=8),
}

def para(text,style='body'):return Paragraph(text,ST[style])
def safe(text):return escape(str(text))
def section(text):return para(safe(text.upper()),'section')
def bullet(text):return para('– '+safe(text),'bullet')
def href(url,label):return '<a color="#277fae" href="'+safe(url)+'">'+safe(label)+'</a>'
def header(subtitle):
 return [para(safe(profile['name'].upper()),'name'),para(safe(subtitle),'subtitle'),para(safe(profile['location'])+'; '+href('mailto:'+profile['email'],profile['email'])+'<br/>'+href('https://vaasiilii.github.io/','vaasiilii.github.io')+'; '+href('https://orcid.org/0009-0003-0270-9355','ORCID 0009-0003-0270-9355'),'small')]
def profiles():
 links=[href(x['url'],x['label']) for x in profile['links']]
 return para(' / '.join(links),'small')
def degree():
 e=education[1]
 return [para(safe(e['qualification']),'title'),para('SPbGASU, '+safe(e['period'])+'. Major: Construction of Bridges and Tunnels. Six-year, full-time programme; 360 ECTS; ISCED level 7 (Master or equivalent). GPA 4.93/5.00.')]
def qualifications():
 return [para('Professional retraining','title'),para('Programming for BIM Platforms, Peter the Great St. Petersburg Polytechnic University, 2024–2025. Qualification: Programmer.<br/>Professional Translation, SPbGASU, 2020–2022. Qualification: Translator; 1,824 academic hours.')]
def language():return para('Russian: native. English: B2 (self-assessed). German: A2.')
def footer(kind):
 def draw(canvas,doc):
  canvas.saveState();w,h=A4
  canvas.setStrokeColor(colors.HexColor('#d8ddde'));canvas.line(19*mm,17*mm,w-19*mm,17*mm)
  canvas.setFont('Helvetica',8);canvas.setFillColor(MUTED)
  canvas.drawString(19*mm,12*mm,kind+' CV; updated 6 December 2026')
  canvas.drawRightString(w-19*mm,12*mm,f'{doc.page} / 2');canvas.restoreState()
 return draw
def save(name,story,kind):
 out=ROOT/'media/docs'/name
 doc=SimpleDocTemplate(str(out),pagesize=A4,rightMargin=19*mm,leftMargin=19*mm,topMargin=18*mm,bottomMargin=24*mm,title=profile['name']+' — '+kind+' CV',author=profile['name'],subject='Public curriculum vitae, December 2026',pageCompression=1)
 doc.build(story,onFirstPage=footer(kind),onLaterPages=footer(kind))

work=header('CIVIL & STRUCTURAL ENGINEER')
work += [section('Professional profile'),para('Civil and structural engineer with design and structural-assessment experience since April 2022. My work covers industrial and civil buildings, steel and reinforced-concrete structures, field inspections and verification calculations.'),section('Professional experience'),para('URBAN LLC / Structural Design Engineer','title'),para('Saint Petersburg, Russia; April 2022–present','small'),para('Technician, 2022–2024; Category III Engineer, 2024–2026; Category I Engineer since July 2026.')]
work += [bullet(x) for x in profile['about_sections'][0]['points']]
work += [section('Selected engineering work')]
for slug,label in [('industrial-floor-assessment','Existing industrial floor'),('container-tipper-hangar','Container tipper hangar'),('fish-processing-facility-internal-gallery','Internal pedestrian gallery')]:
 r=next(x for x in projects if x['slug']==slug)
 work += [para(href('https://vaasiilii.github.io/#project-'+slug,label),'title')]+([para(safe(r['year'])+'; '+safe(r['construction_status']),'small')] if r.get('construction_status') else [])+[para(safe(r['outcome']))]
work += [PageBreak(),para('VASILII ANDREEV / PROFESSIONAL CV','title'),section('Education')]+degree()+qualifications()
work += [section('Postgraduate research'),para(safe(education[0]['qualification'])+', SPbGASU, 2026–present. Research focuses on infrastructure lifecycle management and structural assessment.'),para('Developed a lifecycle-management assessment algorithm and applied it to the Alarchin Bridge case study. Proposed further research concerns digital twins and condition-informed maintenance.'),section('Software and methods'),para('<b>Structural analysis:</b> SOFiSTiK, SCAD Office, LIRA-SAPR 2021; introductory PLAXIS 2D.<br/><b>CAD and BIM:</b> AutoCAD, Revit, Tekla Structures.<br/><b>Assessment:</b> visual and instrumental inspections, dimensional and geodetic surveys, defect mapping, verification calculations.'),section('Languages'),language(),section('Professional and academic profiles'),profiles(),para(href('https://vaasiilii.github.io/','Project portfolio and technical evidence'),'small'),para('References available upon request.','small')]
save('Vasilii_Andreev_Work_CV.pdf',work,'Professional')

academic=header('POSTGRADUATE RESEARCHER / CIVIL & STRUCTURAL ENGINEER')
academic += [section('Research profile'),para('Bridge and tunnel engineering specialist researching lifecycle management and the assessment of existing infrastructure.'),para('Completed work: development of a lifecycle-management assessment algorithm, its adaptation to bridges and application to Alarchin Bridge. Publications also examine the economic implications of digital twins.'),section('Proposed doctoral direction'),para(safe(profile['research_question']),'title'),para('Proposed work would connect inspection and structural-health-monitoring data with structural and deterioration models to support maintenance and rehabilitation decisions.'),section('Education'),para(safe(education[0]['qualification']),'title'),para('Saint Petersburg State University of Architecture and Civil Engineering (SPbGASU), 2026–present.')]+degree()
academic += [para('Graduation thesis: Major Rehabilitation of the Alarchin Bridge, a Federal Cultural Heritage Site. Thesis grade: Excellent.'),section('Research experience'),para('Infrastructure lifecycle management / 2023–present','title')]
academic += [bullet('Developed an integral assessment approach for lifecycle-management systems at the operation stage.'),bullet('Adapted the assessment methodology to bridges and tested it using the Alarchin Bridge case study.'),bullet('Reviewed digital-twin applications and their economic implications for construction and infrastructure maintenance.')]
academic += [section('Recognition'),para('First place, SPbGASU graduation-thesis competition, speciality 08.05.01, June 2026. Silver Certificate, Golden Trezzini Awards 2026, Alarchin Bridge rehabilitation project.'),PageBreak(),para('VASILII ANDREEV / ACADEMIC CV','title'),section('Publications'),para('Titles are English translations of the original Russian publications.','small')]
for r in [r for r in publications if r.get('visible',True) and r['type']!='Conference abstract']:
 academic.append(para(safe(r['authors'])+'. '+href(r['url'],r['title'])+'. '+safe(r['venue'])+'.','citation'))
abstract=next(r for r in publications if r['type']=='Conference abstract')
academic += [section('Conference abstract'),para(safe(abstract['authors'])+'. '+href(abstract['researchgate_url'],abstract['title'])+'. '+safe(abstract['venue'])+'.','citation'),section('Professional practice'),para('URBAN LLC / Structural Design Engineer, 2022–present. Structural analysis and design, inspections, condition assessment and verification calculations. Career progression: Technician; Category III Engineer; Category I Engineer.'),section('Software and additional qualifications'),para('SOFiSTiK, SCAD Office, LIRA-SAPR 2021; introductory PLAXIS 2D. AutoCAD, Revit and Tekla Structures. Professional retraining: Programming for BIM Platforms (2024–2025) and Professional Translation (2020–2022).'),section('Languages and academic profiles'),language(),profiles()]
save('Vasilii_Andreev_PhD_CV.pdf',academic,'Academic / PhD')
