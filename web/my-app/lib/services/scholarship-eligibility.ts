import type { Scholarship, StudentProfile } from "@/types/database";

export type ScholarshipEligibilityResult = {
  status:
    | "Eligible"
    | "Potentially eligible"
    | "Not enough information"
    | "Not eligible";
  reasons: string[];
};

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'");
}

function academicLevelRank(value: string) {
  const level = normalize(value);
  if (level.includes("high school")) return 1;
  if (level.includes("undergraduate")) return 2;
  if (level.includes("graduate")) return 3;
  return null;
}

export function evaluateScholarshipEligibility(
  scholarship: Scholarship,
  studentProfile: StudentProfile | null,
  citizenshipCountry: string | null,
): ScholarshipEligibilityResult {
  const mismatches: string[] = [];
  const missing: string[] = [];
  let structuredCriteriaCount = 0;

  if (scholarship.eligible_countries !== null) {
    structuredCriteriaCount += 1;
    if (scholarship.eligible_countries.length > 0) {
      if (!citizenshipCountry?.trim()) {
        missing.push("Add your country of citizenship to your profile.");
      } else if (
        !scholarship.eligible_countries.some(
          (country) => normalize(country) === normalize(citizenshipCountry),
        )
      ) {
        mismatches.push("Your citizenship is not in the listed eligible countries.");
      }
    }
  }

  if (scholarship.degree_levels !== null) {
    structuredCriteriaCount += 1;
    if (scholarship.degree_levels.length > 0) {
      const preferredDegree = studentProfile?.preferred_degree;
      if (!preferredDegree) {
        missing.push("Add your preferred degree level to your academic profile.");
      } else if (
        !scholarship.degree_levels.some(
          (degree) => normalize(degree) === normalize(preferredDegree),
        )
      ) {
        mismatches.push("Your preferred degree does not match the listed degree levels.");
      }
    }
  }

  if (scholarship.subject_areas !== null) {
    structuredCriteriaCount += 1;
    if (scholarship.subject_areas.length > 0) {
      const intendedMajor = studentProfile?.intended_major;
      if (!intendedMajor?.trim()) {
        missing.push("Add your intended major to your academic profile.");
      } else {
        const major = normalize(intendedMajor);
        const matches = scholarship.subject_areas.some((subject) => {
          const normalizedSubject = normalize(subject);
          return (
            major === normalizedSubject ||
            major.includes(normalizedSubject) ||
            normalizedSubject.includes(major)
          );
        });
        if (!matches) {
          mismatches.push("Your intended major does not match the listed subject areas.");
        }
      }
    }
  }

  if (scholarship.minimum_gpa !== null) {
    structuredCriteriaCount += 1;
    if (studentProfile?.gpa === null || studentProfile?.gpa === undefined) {
      missing.push("Add your GPA to your academic profile.");
    } else if (studentProfile.gpa < scholarship.minimum_gpa) {
      mismatches.push(
        `Your GPA is below the listed minimum of ${scholarship.minimum_gpa}.`,
      );
    }
  }

  if (scholarship.minimum_academic_level !== null) {
    structuredCriteriaCount += 1;
    const studentLevel = studentProfile?.academic_level;
    const requiredRank = academicLevelRank(scholarship.minimum_academic_level);
    const studentRank = studentLevel ? academicLevelRank(studentLevel) : null;
    if (!studentLevel) {
      missing.push("Add your current education level to your academic profile.");
    } else if (
      requiredRank === null ||
      studentRank === null
    ) {
      missing.push("The academic-level requirement needs manual review.");
    } else if (studentRank < requiredRank) {
      mismatches.push(
        `The listed minimum education level is ${scholarship.minimum_academic_level}.`,
      );
    }
  }

  const criteriaIncomplete =
    scholarship.eligible_countries === null ||
    scholarship.degree_levels === null ||
    scholarship.subject_areas === null ||
    scholarship.minimum_gpa === null ||
    scholarship.minimum_academic_level === null;

  if (scholarship.degree_level) {
    structuredCriteriaCount += 1;
    const preferredDegree = studentProfile?.preferred_degree;
    if (!preferredDegree?.trim()) {
      missing.push("Add your preferred degree level to your academic profile.");
    } else if (normalize(preferredDegree) !== normalize(scholarship.degree_level)) {
      mismatches.push(`Degree level mismatch: scholarship is for ${scholarship.degree_level}.`);
    }
  }

  const gpaMatch = scholarship.typical_competitive_gpa?.match(/(\d+(?:\.\d+)?)/);
  if (gpaMatch) {
    structuredCriteriaCount += 1;
    const required = parseFloat(gpaMatch[1]);
    if (studentProfile?.gpa === null || studentProfile?.gpa === undefined) {
      missing.push("Add your GPA to your academic profile.");
    } else if (studentProfile.gpa < required) {
      mismatches.push(`Your GPA is below the typical competitive GPA of ${scholarship.typical_competitive_gpa}.`);
    }
  }

  if (mismatches.length && scholarship.eligibility_verified) {
    return { status: "Not eligible", reasons: mismatches };
  }
  if (missing.length || mismatches.length) {
    return {
      status: "Not enough information",
      reasons: [
        ...mismatches.map(
          (mismatch) =>
            `${mismatch} The listed criteria are not verified, so confirm with the provider.`,
        ),
        ...missing,
      ],
    };
  }
  if (structuredCriteriaCount === 0) {
    return {
      status: "Not enough information",
      reasons: [
        "Structured eligibility criteria have not been provided. Review the official source.",
      ],
    };
  }
  if (!scholarship.eligibility_verified) {
    return {
      status: "Potentially eligible",
      reasons: [
        "Your profile matches the structured criteria currently listed.",
        ...(criteriaIncomplete
          ? ["Some criteria have not been entered as structured data."]
          : []),
        "The eligibility information has not been fully verified; confirm details with the official source.",
      ],
    };
  }
  return {
    status: "Eligible",
    reasons: [
      "Your profile matches the structured criteria marked as verified.",
      "Confirm the current requirements with the scholarship provider before applying.",
    ],
  };
}
