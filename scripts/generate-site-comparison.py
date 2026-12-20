# /// script
# dependencies = ["xlsxwriter==3.2.5"]
# ///
"""Run with uv run scripts/generate-site-comparison.py. The export is static."""
from datetime import datetime
from pathlib import Path

import xlsxwriter


FILE = Path(__file__).resolve().parents[1] / 'public/examples/compare-sites.xlsx'
LINK = 'https://robot-wiki.com/data-hardware/industrial-deployment/#second-site'

# Illustrative totals from two 8-hour shifts at each site.
INPUTS = [
    ('Installation, person-hours', 120, 72, 'Count all crews once. Include vendor work.'),
    ('Paid station hours', 16, 16, 'Include downtime during paid shifts.'),
    ('Pick attempts', 2100, 1700, 'Count failed attempts and retries.'),
    ('Boxes accepted', 2000, 1600, 'Count each accepted box once.'),
    ('Operator minutes', 60, 64, 'Sum all helpers, including remote operators.'),
]
# A blank represents missing data. A zero denominator has no rate.
RATES = [
    ('Boxes per paid hour', '{c}10/{c}8', 125, 100, 'Use total boxes divided by total station hours.'),
    ('Help per 1,000 boxes (min)', '{c}11*1000/{c}10', 30, 40, 'Lower means less help for the same output.'),
    ('Attempts per accepted box', '{c}9/{c}10', 1.05, 1.0625, 'Includes retries. A lower value is better.'),
]


def build(path):
    with xlsxwriter.Workbook(path) as book:
        book.set_properties({'title': 'Compare two robot installations', 'author': 'Robot Wiki',
                             'created': datetime(2026, 12, 20)})

        def style(**kw):
            return book.add_format(dict(font_name='Calibri', font_size=11, font_color='#1C1C1A',
                                        valign='vcenter', **kw))

        title = book.add_format({'font_size': 18, 'bold': True, 'font_color': '#1C1C1A', 'valign': 'vcenter'})
        sub = style(bold=True, bg_color='#E1E9EE')
        text = style(text_wrap=True)
        num = '#,##0.00##'
        input_style = style(bg_color='#DFEFF9', num_format=num)
        sample_style = style(bg_color='#F2F2F0', num_format=num)
        result = style(bold=True, num_format=num)
        difference = style(num_format='+#,##0.00##;-#,##0.00##;0.00')
        notes = style(bg_color='#DFEFF9', text_wrap=True)

        for example in (True, False):
            sheet = book.add_worksheet('Worked example' if example else 'Your sites')
            sheet.set_landscape()
            sheet.fit_to_pages(1, 1)
            sheet.hide_gridlines(2)
            sheet.freeze_panes(5, 1)
            sheet.set_default_row(25)
            for col, width in enumerate([30, 16, 16, 17, 47]):
                sheet.set_column(col, col, width)
            sheet.set_row(0, 38)
            sheet.merge_range('A1:E1', 'Does the second site take less work?', title)
            sheet.merge_range('A2:E2', 'Illustrative packing job. Open “Your sites” to use real totals.'
                              if example else 'Enter totals in blue. Leave unknowns empty. Use zero only for a measured zero.', text)
            sheet.merge_range('A3:E3', 'Match the job, counting rule, shift length and order mix. Change is the second site minus the first.', text)
            sheet.write_row('A5', ['Measure', 'First site', 'Second site', 'Change', 'How to count'], sub)
            sheet.merge_range('A6:E6', 'Setup and operating totals', sub)
            sheet.merge_range('A13:E13', 'Rates across the full observation period', sub)
            sheet.merge_range('A18:E18', 'Records for this comparison', sub)

            def delta(r, cached):
                sheet.write_formula(f'D{r}', f'=IF(COUNT(B{r}:C{r})=2,C{r}-B{r},"")',
                                    difference, cached if example else '')

            for row, (name, first, second, note) in enumerate(INPUTS, 7):
                sheet.write(f'A{row}', name, text)
                for col, value in zip('BC', [first, second]):
                    sheet.write(f'{col}{row}', value if example else None,
                                sample_style if example else input_style)
                sheet.data_validation(f'B{row}:C{row}', {
                    'validate': 'integer' if row in (9, 10) else 'decimal',
                    'criteria': '>' if row == 8 else '>=', 'value': 0,
                    'error_message': 'Use positive paid hours.' if row == 8 else 'Use a nonnegative count.',
                })
                delta(row, second - first)
                sheet.write(f'E{row}', note, text)
            sheet.write('A12', 'Inputs', sub)
            for c in 'BC':
                check = (f'=IF(COUNTA({c}7:{c}11)=0,"",IF(COUNT({c}7:{c}11)<5,"Incomplete",'
                         f'IF(OR(MIN({c}7:{c}11)<0,{c}8=0,{c}10>{c}9,MOD({c}9,1)<>0,'
                         f'MOD({c}10,1)<>0),"Check totals","Ready")))')
                sheet.write_formula(c+'12', check, sub, 'Ready' if example else '')
            sheet.write('E12', 'Accepted boxes cannot exceed attempts.', text)

            for row, (name, formula, first, second, note) in enumerate(RATES, 14):
                sheet.write(f'A{row}', name, text)
                for c, value in zip('BC', [first, second]):
                    rate = formula.format(c=c)
                    sheet.write_formula(c+str(row), f'=IF({c}12="Ready",IFERROR({rate},"No output"),"")',
                                        result, value if example else '')
                delta(row, second - first)
                sheet.write(f'E{row}', note, text)

            sheet.merge_range('A17:E17', 'Installation fell by 48 person-hours. Each 1,000 boxes needed 10 more operator minutes.'
                              if example else 'If output is zero, keep the total minutes. Help per accepted box is undefined.', text)
            for i, (key, value) in enumerate([
                ('Workflow and acceptance', 'Both sites pack the same box mix. Count one accepted box after the final scan.'),
                ('First site evidence', 'Illustration only. Two eight-hour shifts.'),
                ('Second site evidence', 'Illustration only. Two eight-hour shifts.')], 19):
                sheet.write('A'+str(i), key, text)
                sheet.merge_range(f'B{i}:E{i}', value if example else '', text if example else notes)
            sheet.write_url('A23', LINK, string='Robot Wiki guide')
            sheet.merge_range('B23:E23', 'Record the dates, robot version, crews and sources. Keep a copy of the shift logs.', text)


if __name__ == '__main__':
    build(FILE)
