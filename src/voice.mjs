// Formula line and 3D object for each calculator, plus the featured cards and degree links.
const art = { marks: 'f-favourite', money: 'deg-bcom', length: 'h-tools', area: 'h-tools', more: 'h-compare', maths: 'deg-ba' };
const artOne = { 'cuet-score-calculator': 'f-verified', 'cuet-pg-college-predictor': 'h-university', 'cat-percentile-calculator': 'deg-mba', 'percentage-calculator-online': 'deg-bcom', 'online-university-roi-calculator': 'h-university', 'gallons-to-liters-calculator': 'deg-msc', 'cubic-foot-to-cubic-meter-calculator': 'deg-msc', 'hours-to-minutes-calculator': 'f-replies', 'age-calculator': 'f-protected', 'binary-to-hex-calculator': 'deg-bca', 'volume-of-cuboid-calculator': 'h-tools' };
const talk = {
  'cgpa-to-percentage-calculator': { formula: 'Percentage = CGPA × 9.5' },
  'sgpa-to-percentage-calculator': { formula: 'Percentage = SGPA × 10 − 7.5' },
  'gpa-to-percentage-calculator': { formula: 'Percentage = GPA ÷ scale × 100' },
  'percentage-calculator-online': { formula: 'Percentage = part ÷ total × 100' },
  'cuet-score-calculator': { formula: 'UG score = right × 5 − wrong', formula2: 'PG score = right × 4 − wrong' },
  'cuet-pg-college-predictor': { formula: 'Margin = your score − last cut-off' },
  'cat-percentile-calculator': { formula: 'Percentile = (test takers − rank) ÷ test takers × 100' },
  'education-loan-emi-calculator': { split: 1, formula: 'EMI = P × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1)' },
  'online-university-roi-calculator': { formula: 'ROI = (extra salary × years − fee) ÷ fee × 100' },
  'how-to-calculate-roi-calculator': { formula: 'ROI = (returned − invested) ÷ invested × 100' },
  'age-calculator': { formula: 'Age = chosen date − date of birth' },
  'bmi-calculator': { formula: 'BMI = weight in kg ÷ (height in m)²' },
  'calculators-for-fractions': { formula: 'a/b + c/d = (ad + bc) ÷ bd' },
  'volume-of-cuboid-calculator': { formula: 'Volume = length × width × height' }
};
export const voice = t => ({ art: artOne[t.slug] || art[t.cat], ...(talk[t.slug] || {}) });
// a second object for the four big cards on the list page
export const popular = [['cgpa-to-percentage-calculator', 'Forms want a percentage. You have a CGPA.', '#fdf1ea'], ['education-loan-emi-calculator', 'Know the monthly cost before you borrow.', '#eaf1fb'], ['online-university-roi-calculator', 'Check if a degree earns back its fee.', '#edf5ea'], ['cuet-score-calculator', 'Add up your marks from the answer key.', '#f4eefa']];
export const degrees = [['Online MBA', 'online-mba', 'deg-mba'], ['Online MCA', 'online-mca', 'deg-mca'], ['Online M.Com', 'online-mcom', 'deg-mcom'], ['Online M.Sc', 'online-msc', 'deg-msc'], ['Online BBA', 'online-bba', 'deg-bba'], ['Online BCA', 'online-bca', 'deg-bca'], ['Online B.Com', 'online-bcom', 'deg-bcom'], ['Online BA', 'online-ba', 'deg-ba']];
