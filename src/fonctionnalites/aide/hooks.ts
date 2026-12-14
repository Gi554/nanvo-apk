import { useMutation } from "@tanstack/react-query";

import { ecrireEquipe } from "./api";

export const useEcrireEquipe = () => useMutation({ mutationFn: ecrireEquipe });
