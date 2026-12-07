"""Read the five ACT points in RSS figure 9a. Requires Poppler's pdftotext and pdftocairo."""
import argparse
import json
import re
import subprocess
import tempfile
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

URL = 'https://www.roboticsproceedings.org/rss19/p016.pdf'


def act_points(pdf, directory):
    prose = subprocess.check_output(['pdftotext', '-raw', '-f', '10', '-l', '10', pdf, '-'], text=True)
    prose = ' '.join(prose.split())
    anchors = re.search(r'from (\d+)% at k = 1 to (\d+)% at k = 100', prose)
    if not anchors or any(s not in prose for s in ['separate policies for each k', 'averaged across 4 settings',
                                                    '2 simulated tasks with either human or scripted data',
                                                    'ACT without the temporal ensemble']):
        raise ValueError('Check the anchors and training conditions in the ACT paper.')

    labels = ET.fromstring(subprocess.check_output(['pdftotext', '-bbox', '-f', '11', '-l', '11', pdf, '-']))
    words = labels.findall('.//{*}word')
    tick_rows = []
    for start in (w for w in words if w.text == '1'):
        same_line = sorted((w for w in words if abs(float(w.get('yMin')) - float(start.get('yMin'))) < 0.5
                            and float(w.get('xMin')) >= float(start.get('xMin'))), key=lambda w: float(w.get('xMin')))
        if [w.text for w in same_line[:5]] == ['1', '10', '100', '200', '400']:
            tick_rows.append([int(w.text) for w in same_line[:5]])
    if len(tick_rows) != 1:
        raise ValueError('Cannot identify the five chunk lengths on the source axis.')

    svg = directory / 'figure.svg'
    subprocess.run(['pdftocairo', '-f', '11', '-l', '11', '-svg', pdf, svg], check=True)
    curves = []
    for p in ET.parse(svg).iter('{http://www.w3.org/2000/svg}path'):
        if not re.search(r'stroke:rgb\(0%,6[23][.\d]*%,100%\)', p.get('style', '')):
            continue
        points = re.findall(r'[ML]\s+([-\d.]+)\s+([-\d.]+)', p.get('d', ''))
        if len(points) == 5 and all(float(a[0]) < float(b[0]) for a, b in zip(points, points[1:])):
            curves.append([float(y) for _, y in points])
    if len(curves) != 1:
        raise ValueError('Cannot identify a unique five-point blue ACT trace in figure 9a.')
    heights, lengths = curves[0], tick_rows[0]
    low, high = map(int, anchors.groups())
    # Use the authors' two printed rates to calibrate the vertical coordinate.
    return [{'moves': length, 'percent': round(low + (height - heights[0]) * (high - low) / (heights[2] - heights[0])),
             'fromPlot': length not in (1, 100)} for length, height in zip(lengths, heights)]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pdf', type=Path, help='Use a local copy of the RSS proceedings PDF.')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        directory = Path(tmp)
        pdf = args.pdf or directory / 'act.pdf'
        if args.pdf is None:
            with urllib.request.urlopen(URL, timeout=35) as response:
                pdf.write_bytes(response.read())
        print(json.dumps(act_points(pdf, directory)))
