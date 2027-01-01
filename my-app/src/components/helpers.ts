import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import type { GameState } from "#/server/game/types";

function useCustomMutationConfig(gameKey: string[]) {
	const queryClient = useQueryClient();
	return {
		onMutate: async () => {
			await queryClient.cancelQueries({ queryKey: gameKey });
		},
		onSuccess: (updatedGameState: GameState) => {
			queryClient.setQueryData(gameKey, updatedGameState);
		},
		onError: (err: Error) => {
			console.error(err.message);
			queryClient.invalidateQueries({ queryKey: gameKey });
		},
	};
}

export function useGameStateMutationConfig(gameId: string) {
	const gameKey = ["game", gameId];
	const isAnyGameActionPending = useIsMutating({ mutationKey: gameKey }) > 0;

	return {
		mutationConfig: useCustomMutationConfig(gameKey),
		isAnyGameActionPending,
	};
}
