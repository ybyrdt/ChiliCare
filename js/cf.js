function calculateDiseaseCF(disease, selectedConfidence, symptoms) {
  const symptomById = new Map(symptoms.map((symptom) => [symptom.id, symptom]));
  const evidence = disease.symptoms
    .map((id) => {
      const symptom = symptomById.get(id);
      const userConfidence = selectedConfidence[id] || 0;
      if (!symptom || userConfidence <= 0) return null;
      return {
        id,
        text: symptom.text,
        expert: symptom.expert,
        user: userConfidence,
        evidence: symptom.expert * userConfidence
      };
    })
    .filter(Boolean);

  let combined = 0;
  const steps = [];
  evidence.forEach((item, index) => {
    const previous = combined;
    combined = index === 0 ? item.evidence : previous + item.evidence * (1 - previous);
    if (index > 0) {
      steps.push({
        left: previous,
        right: item.evidence,
        result: combined
      });
    }
  });

  return {
    diseaseId: disease.id,
    diseaseName: disease.name,
    shortName: disease.shortName,
    confidence: combined,
    percentage: combined * 100,
    evidence,
    steps
  };
}

function calculateAllDiseases(diseases, selectedConfidence, symptoms) {
  return diseases
    .map((disease) => calculateDiseaseCF(disease, selectedConfidence, symptoms))
    .filter((result) => result.evidence.length > 0)
    .sort((a, b) => b.confidence - a.confidence);
}
