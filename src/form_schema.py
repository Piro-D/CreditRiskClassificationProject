
def number(key, label, hint=None):
    return {'key': key, 'label': label, 'hint': hint}


def select(key, label, choices):
    return {
        'key': key,
        'label': label,
        'options': [{'value': value, 'label': text} for value, text in choices],
    }


YEAR_RANGES = [
    ('< 1 yr', 'Less than 1 year'),
    ('1 <= ... < 4 yrs', '1 to under 4 years'),
    ('4 <= ... < 7 yrs', '4 to under 7 years'),
    ('>= 7 yrs', '7 years or more'),
]

GROUPS = [
    {'title': 'Loan details', 'icon': 'loan', 'fields': [
        number('amount', 'Credit amount (IDR)', 'Enter the credit amount in Indonesian Rupiah (Rp).'),
        number('duration', 'Loan duration (months)'),
        select('purpose', 'Loan purpose', [
            ('car (new)', 'New car'), ('car (used)', 'Used car'),
            ('furniture/equipment', 'Furniture or equipment'), ('radio/television', 'Radio or television'),
            ('domestic appliances', 'Domestic appliances'), ('repairs', 'Repairs'),
            ('vacation', 'Vacation'), ('retraining', 'Retraining'),
            ('business', 'Business'), ('others', 'Other'),
        ]),
        select('installment_rate', 'Installment rate (% of disposable income)', [
            ('< 20', 'Below 20%'), ('20 <= ... < 25', '20% to under 25%'),
            ('25 <= ... < 35', '25% to under 35%'), ('>= 35', '35% or more'),
        ]),
    ]},
    {'title': 'Financial profile', 'icon': 'finance', 'fields': [
        select('status', 'Checking account status', [
            ('no checking account', 'No checking account'),
            ('... < 0 DM', 'Below Rp0'),
            ('0<= ... < 200 DM', 'Rp0 to under Rp3,033,800'),
            ('... >= 200 DM / salary for at least 1 year',
             'Rp3,033,800 or more, or salary for at least 1 year'),
        ]),
        select('savings', 'Savings balance', [
            ('unknown/no savings account', 'Unknown or no savings account'),
            ('... <  100 DM', 'Below Rp1,516,900'),
            ('100 <= ... <  500 DM', 'Rp1,516,900 to under Rp7,584,500'),
            ('500 <= ... < 1000 DM', 'Rp7,584,500 to under Rp15,169,000'),
            ('... >= 1000 DM', 'Rp15,169,000 or more'),
        ]),
        select('credit_history', 'Credit history', [
            ('delay in paying off in the past', 'Past payment delay'),
            ('critical account/other credits elsewhere', 'Critical account or other credit elsewhere'),
            ('no credits taken/all credits paid back duly', 'No previous credit or all credit repaid on time'),
            ('existing credits paid back duly till now', 'Existing credit paid on time so far'),
            ('all credits at this bank paid back duly', 'All credit at this bank repaid on time'),
        ]),
        select('number_credits', 'Existing credits at this bank', [
            ('1', '1'), ('2-3', '2 to 3'), ('4-5', '4 to 5'), ('>= 6', '6 or more'),
        ]),
        select('other_installment_plans', 'Other installment plans', [
            ('none', 'None'), ('bank', 'Bank'), ('stores', 'Stores'),
        ]),
        select('other_debtors', 'Co-applicant or guarantor', [
            ('none', 'None'), ('co-applicant', 'Co-applicant'), ('guarantor', 'Guarantor'),
        ]),
    ]},
    {'title': 'Employment and housing', 'icon': 'home', 'fields': [
        select('employment_duration', 'Employment duration', [('unemployed', 'Unemployed'), *YEAR_RANGES]),
        select('job', 'Job category', [
            ('unemployed/unskilled - non-resident', 'Unemployed or unskilled, non-resident'),
            ('unskilled - resident', 'Unskilled, resident'),
            ('skilled employee/official', 'Skilled employee or official'),
            ('manager/self-empl./highly qualif. employee', 'Manager, self-employed, or highly qualified'),
        ]),
        select('housing', 'Housing', [('for free', 'Free housing'), ('rent', 'Rent'), ('own', 'Own')]),
        select('present_residence', 'Time at current residence', YEAR_RANGES),
        select('property', 'Property', [
            ('unknown / no property', 'Unknown or no property'), ('car or other', 'Car or other property'),
            ('building soc. savings agr./life insurance', 'Building society savings or life insurance'),
            ('real estate', 'Real estate'),
        ]),
        select('foreign_worker', 'Foreign worker', [('yes', 'Yes'), ('no', 'No')]),
    ]},
    {'title': 'Applicant details', 'icon': 'person', 'fields': [
        number('age', 'Age (years)'),
        select('personal_status_sex', 'Personal status and sex', [
            ('male : divorced/separated', 'Male, divorced or separated'),
            ('female : non-single or male : single', 'Female, non-single or male, single'),
            ('male : married/widowed', 'Male, married or widowed'),
            ('female : single', 'Female, single'),
        ]),
        select('people_liable', 'People financially supported', [('0 to 2', '0 to 2'), ('3 or more', '3 or more')]),
        select('telephone', 'Telephone registered to applicant', [('no', 'No'), ('yes (under customer name)', 'Yes')]),
    ]},
]

FIELDS = {field['key']: field for group in GROUPS for field in group['fields']}

EXAMPLE = {
    'amount': 48540800, 'duration': 18, 'purpose': 'furniture/equipment', 'installment_rate': '20 <= ... < 25',
    'status': '0<= ... < 200 DM', 'savings': '100 <= ... <  500 DM',
    'credit_history': 'existing credits paid back duly till now', 'number_credits': '1',
    'other_installment_plans': 'none', 'other_debtors': 'none',
    'employment_duration': '4 <= ... < 7 yrs', 'job': 'skilled employee/official', 'housing': 'rent',
    'present_residence': '1 <= ... < 4 yrs', 'property': 'car or other', 'foreign_worker': 'no',
    'age': 34, 'personal_status_sex': 'female : single', 'people_liable': '0 to 2', 'telephone': 'no',
}
