import { computeBmi, bmiCategory } from '../src/utils/bmi';

describe('bmi utils', () => {
  test('computes BMI for valid inputs', () => {
    expect(computeBmi(70, 175)).toBeCloseTo(22.86, 1);
  });

  test('returns null for missing inputs', () => {
    expect(computeBmi(null, 175)).toBeNull();
    expect(computeBmi(70, 0)).toBeNull();
  });

  test('categorises BMI', () => {
    expect(bmiCategory(17)).toBe('underweight');
    expect(bmiCategory(22)).toBe('normal');
    expect(bmiCategory(28)).toBe('overweight');
    expect(bmiCategory(32)).toBe('obese');
    expect(bmiCategory(null)).toBe('unknown');
  });
});
