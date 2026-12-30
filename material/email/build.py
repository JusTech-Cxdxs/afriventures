"""Design reference for the site's emails. Run: python3 build.py  ->  one .html file for each purpose."""
import html as H, pathlib
F = "'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif"
G, INK, BODY, MUTED, LINE, PAGE, SOFT = '#1f7a3d', '#0b2a1c', '#33473c', '#64756b', '#e1e9e4', '#eef3ef', '#f6faf7'
T = {'success': ('#dcfce7', '#166534', '#16a34a'), 'notice': ('#e3f1ea', '#14532d', '#1f7a3d'), 'urgent': ('#fef3c7', '#92400e', '#d97706')}
NAMES = dict(isuzu='Isuzu', foton='Foton', soueast='Soueast', baic='BAIC', mitsubishi='Mitsubishi Motors', tata='Tata', sinotruk='Sinotruk', bridgestone='Bridgestone', bosch='Bosch', mahindra='Mahindra', hero='Hero', cfao='CFAO', brcgs='BRCGS Food Safety', halal='Halal', sedex='Sedex', ecocert='Ecocert')
BRANDS = ['isuzu', 'foton', 'soueast', 'baic', 'mitsubishi', 'mahindra', 'bridgestone', 'cfao']
VEHICLES = ['isuzu', 'foton', 'soueast', 'baic', 'mitsubishi', 'tata', 'hero', 'bridgestone']
FARM = ['mahindra', 'brcgs', 'halal', 'sedex']

def p(t): return f'<p class="b" style="margin:0 0 16px;font:400 15px/1.65 {F};color:{BODY}">{t}</p>'
def small(t): return f'<p class="m" style="margin:0 0 14px;font:400 13px/1.55 {F};color:{MUTED}">{t}</p>'
def ref(label, value, sub):
    bg, fg, _ = T['success']
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;background:{bg};border-radius:12px" class="ok"><tr><td class="okt" style="padding:16px 20px;font-family:{F};color:{fg}"><p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">{label}</p><p style="margin:0;font-size:24px;line-height:1.25;font-weight:800">{value}</p><p style="margin:6px 0 0;font-size:13px;line-height:1.5">{sub}</p></td></tr></table>'
def box(rows):
    out = ''
    for i, (k, v) in enumerate(rows):
        b = f'border-top:1px solid {LINE};' if i else ''
        out += f'<tr><td class="m l" valign="top" width="34%" style="padding:11px 12px 11px 16px;{b}font:400 13px/1.45 {F};color:{MUTED}">{k}</td><td class="s l" valign="top" style="padding:11px 16px 11px 0;{b}font:600 14px/1.5 {F};color:{INK}">{v}</td></tr>'
    return f'<table role="presentation" class="x" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;border:1px solid {LINE};border-radius:12px;background:{SOFT};border-collapse:separate">{out}</table>'
def quote(t): return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px"><tr><td class="b" style="padding:4px 0 4px 16px;border-left:4px solid {G};font:400 15px/1.65 {F};color:{BODY}">{t}</td></tr></table>'
def button(t, url='#'): return f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 22px"><tr><td bgcolor="{G}" style="border-radius:999px;background:{G}"><a href="{url}" style="display:inline-block;padding:13px 28px;font:700 15px/20px {F};color:#fff;text-decoration:none">{t}</a></td></tr></table>'
def strip(title, names):
    rows = ''
    for i in range(0, len(names), 4):
        rows += '<tr>' + ''.join(f'<td width="25%" style="padding:4px"><img src="logos/{n}.png" width="100" alt="{H.escape(NAMES[n])}" style="display:block;width:100%;max-width:118px;height:auto;margin:0 auto;border:1px solid {LINE};border-radius:8px;background:#fff;font:700 12px {F};color:{INK}"></td>' for n in names[i:i + 4]) + '</tr>'
    return f'<tr><td class="x px" align="center" style="padding:22px 28px 20px;background:{SOFT};border-top:1px solid {LINE}"><p class="m" style="margin:0 0 12px;font:700 10.5px/1.4 {F};letter-spacing:.16em;text-transform:uppercase;color:{MUTED}">{title}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:500px">{rows}</table></td></tr>'
CSS = '''@media(max-width:620px){.o{padding:12px 8px 28px!important}.px{padding-left:22px!important;padding-right:22px!important}.h{font-size:21px!important;line-height:28px!important}}
@media(prefers-color-scheme:dark){.pg{background:#0c1511!important}.c{background:#121e18!important;border-color:#24352c!important}.x{background:#0f1914!important;border-color:#24352c!important}.l{border-color:#24352c!important}.s,.h{color:#f1f5f3!important}.b{color:#cfd8d3!important}.m{color:#94a39b!important}.ok{background:#0f2e1d!important}.okt{color:#bbf7d0!important}.lh{background:#fff!important}}'''
def mail(file, chip, tone, side, title, body, brands=None, reason='You are receiving this because you contacted Afri Ventures.'):
    bg, fg, dot = T[tone]
    page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>{title}</title><style>{CSS}</style></head>
<body class="pg" style="margin:0;background:{PAGE}"><table role="presentation" class="pg" width="100%" cellpadding="0" cellspacing="0" style="background:{PAGE}"><tr><td class="o pg" align="center" style="padding:32px 16px 40px">
<table role="presentation" class="c" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border:1px solid {LINE};border-radius:16px;border-collapse:separate;overflow:hidden">
<tr><td height="5" style="height:5px;line-height:5px;font-size:0;background:{G};background:linear-gradient(90deg,#14532d,#1f7a3d 45%,#4caf50)">&nbsp;</td></tr>
<tr><td class="lh px" style="padding:24px 32px 20px;border-bottom:1px solid {LINE};background:#fff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td><img src="logo.png" width="186" alt="Afri Ventures" style="display:block;border:0"></td><td align="right" style="font:600 12px/16px {F};color:{MUTED}">{side}</td></tr></table></td></tr>
<tr><td class="px" style="padding:28px 32px 0"><span style="display:inline-block;padding:5px 12px;border-radius:999px;background:{bg};font:700 12px/16px {F};color:{fg}"><span style="color:{dot}">&#9679;</span>&nbsp; {chip}</span></td></tr>
<tr><td class="px" style="padding:14px 32px 10px"><h1 class="h" style="margin:0 0 18px;font:700 23px/30px {F};color:{INK}">{title}</h1>{body}</td></tr>
{strip(*brands) if brands else ''}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px"><tr><td class="px" align="center" style="padding:22px 32px 0;font:400 12px/1.65 {F};color:{MUTED}"><p class="b" style="margin:0 0 2px;font-size:13px;font-weight:700;color:{BODY}">Afri Ventures</p><p class="m" style="margin:0">Touching Lives Across Africa &middot; A Kewalram Chanrai Group company</p><p class="m" style="margin:8px 0 0">122-132 Oshodi Apapa Expressway, Isolo, Lagos, Nigeria</p><p class="m" style="margin:0"><a href="mailto:africa@afriventures.com" style="color:{G};font-weight:600">africa@afriventures.com</a> &nbsp;&middot;&nbsp; <a href="#" style="color:{G};font-weight:600">WhatsApp</a></p><p class="m" style="margin:12px 0 0;font-size:11px">{reason}</p></td></tr></table>
</td></tr></table></body></html>'''
    pathlib.Path(__file__).with_name(file + '.html').write_text(page)
STAFF = 'Sent to Afri Ventures staff. Who receives which email is set in the admin.'
ALL = ('Brands and partners we work with', BRANDS)
mail('1-enquiry-received', 'Message received', 'success', 'Mobility Solutions', 'Thank you, Ada. We have your message.', p('Our Mobility team will read it and answer you by email.') + ref('Your reference', 'AV-2026-0148', 'Please mention it if you write to us again.') + box([('About', 'Buy or distribute'), ('Business', 'Mobility Solutions'), ('Your message', 'We would like a quotation for two pickups for our farm in Ogun State.')]) + button('Visit Mobility Solutions'), ('Vehicle and tyre brands', VEHICLES))
mail('2-partnership-received', 'Partnership enquiry', 'success', 'Partnerships', 'Thank you for thinking of us as a partner.', p('Your proposal has reached the team that handles partnerships and joint ventures. They will answer you by email.') + ref('Your reference', 'AV-2026-0149', 'Please mention it if you write to us again.') + box([('Company', 'Example Foods Ltd'), ('Country', 'Ghana'), ('Business', 'Agro Processing')]) + button('About Afri Ventures'), ALL)
mail('3-cv-received', 'CV received', 'success', 'Careers', 'Thank you, Ada. Your CV has arrived.', p('Our human resources team will read it. If your experience fits an opening, they will write to you.') + box([('Position', 'Agronomist'), ('File', 'Ada-Applicant-CV.pdf'), ('Received', '30 December 2026')]) + small('We keep CVs only for the time stated in our privacy notice. You can ask us to delete yours at any time.') + button('See our careers page'), ALL, 'You are receiving this because you sent your CV to Afri Ventures.')
mail('4-staff-new-enquiry', 'New enquiry', 'notice', 'Mobility Solutions', 'New enquiry from Ada Example', box([('Kind', 'Buy or distribute'), ('Email', 'ada@example.com'), ('Phone', '+234 800 000 0000'), ('Country', 'Nigeria'), ('Reference', 'AV-2026-0148')]) + quote('We would like a quotation for two pickups for our farm in Ogun State.') + button('Open in the admin') + small('Reply from the admin, or simply answer this email: it goes to the visitor.'), None, STAFF)
mail('5-reply-to-visitor', 'Reply to AV-2026-0148', 'success', 'Mobility Solutions', 'About your enquiry', p('Dear Ada,') + p('Thank you for your interest. This is where the words written by your colleague in the admin appear, exactly as typed, with paragraphs and links.') + p('Kind regards,<br><strong>Name of the colleague</strong><br>Mobility Solutions, Afri Ventures') + quote('You wrote: We would like a quotation for two pickups for our farm in Ogun State.'), ('Vehicle and tyre brands', VEHICLES))
mail('6-invitation', 'Invitation', 'notice', 'Staff', 'You are invited to the Afri Ventures website admin', p('An administrator has made an account for you.') + box([('Role', 'Editor'), ('Team', 'Agro Processing')]) + button('Choose your password') + small('The link works for a limited time. If you did not expect it, ignore this email.'), None, STAFF)
mail('7-new-password', 'Account security', 'notice', 'Staff', 'Choose a new password', p('Someone asked for a new password for your account. If it was you, use the button within one hour.') + button('Choose a new password') + small('If it was not you, ignore this email. Your password stays as it is.'), None, STAFF)
mail('8-daily-reminder', '3 enquiries are waiting', 'urgent', 'Staff', 'These enquiries need an answer', box([('AV-2026-0141', 'Musa Example, Agro Inputs, 3 days'), ('AV-2026-0144', 'Example Foods Ltd, Partnerships, 2 days'), ('AV-2026-0145', 'Efua Example, Careers, 2 days')]) + button('Open the enquiries'), None, STAFF)
