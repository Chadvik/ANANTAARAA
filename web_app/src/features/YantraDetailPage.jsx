import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { YANTRAS } from "../data/constants";
import { YantraDetail } from "./YantraDetail";

export const YantraDetailPage = () => {
  const { yantraId } = useParams();
  const navigate = useNavigate();

  const yantra = useMemo(() => {
    return YANTRAS.find((item) => item.id === yantraId) || YANTRAS[0];
  }, [yantraId]);

  return <YantraDetail yantra={yantra} onBack={() => navigate("/scientist")} />;
};

