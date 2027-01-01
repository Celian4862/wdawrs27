import {
	useIsMutating,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type {
	FunctionMiddlewareAfterServer,
	RequiredFetcher,
} from "@tanstack/react-start";
import type { ZodNumber, ZodObject } from "zod";
import type { $strip } from "zod/v4/core";
import type { GameState } from "#/server/game/types";

type MutationFnType = RequiredFetcher<
	readonly [
		FunctionMiddlewareAfterServer<
			// biome-ignore lint/complexity/noBannedTypes: interop with legacy API
			{},
			unknown,
			undefined,
			{
				token: string;
			},
			undefined,
			undefined,
			undefined
		>,
	],
	ZodObject<
		{
			stateVersion: ZodNumber;
		},
		$strip
	>,
	Promise<GameState>
>;

function useCustomMutation(mutationFn: MutationFnType, gameKey: string[]) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn,
		onMutate: async () => {
			await queryClient.cancelQueries({ queryKey: gameKey });
		},
		onSuccess: (updatedGameState) => {
			queryClient.setQueryData(gameKey, updatedGameState);
		},
		onError: (err) => {
			console.error(err.message);
			queryClient.invalidateQueries({ queryKey: gameKey });
		},
	});
}

export function useMutateGameState(gameId: string, mutationFn: MutationFnType) {
	const gameKey = ["game", gameId];
	const mutation = useCustomMutation(mutationFn, gameKey);
	const isAnyGameActionPending = useIsMutating({ mutationKey: gameKey }) > 0;

	return { mutation, isAnyGameActionPending };
}

export function sendMutation(
	mutation: ReturnType<typeof useCustomMutation>,
	stateVersion: number,
) {
	if (mutation.isPending) {
		return;
	}
	mutation.mutate({ data: { stateVersion } });
}
