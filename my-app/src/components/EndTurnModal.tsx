import {
	useIsMutating,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { endTurn } from "#/server/game/helpers";
import type { HurricaneDrawStatus } from "#/server/game/types";

export default function EndTurnModal({
	gameId,
	stateVersion,
	isYou,
	hurricaneDrawStatus,
}: {
	gameId: string;
	stateVersion: number;
	isYou: boolean;
	hurricaneDrawStatus: HurricaneDrawStatus;
}) {
	const queryClient = useQueryClient();
	const gameKey = ["game", gameId];
	const mutation = useMutation({
		mutationFn: endTurn,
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
	const isAnyGameActionPending = useIsMutating({ mutationKey: gameKey }) > 0;

	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button
					variant="destructive"
					disabled={!isYou || mutation.isPending || isAnyGameActionPending}
					className={`rounded-lg border bg-red-600/70 px-3 py-6 text-base font-semibold motion-safe:transition ${
						hurricaneDrawStatus
							? "cursor-not-allowed brightness-50"
							: "hover:bg-red-600 active:brightness-50"
					}`}
				>
					End Turn
				</Button>
			</AlertDialogTrigger>

			<AlertDialogContent className="w-fit backdrop-blur-xl">
				<AlertDialogHeader>
					<AlertDialogTitle className="text-2xl">
						End your turn?
					</AlertDialogTitle>
					<AlertDialogDescription className="text-xl">
						This will forfeit all leftover actions.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter className="*:p-6 *:text-xl">
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction
						disabled={!isYou || mutation.isPending || isAnyGameActionPending}
						onClick={async () => {
							if (mutation.isPending) {
								return;
							}
							mutation.mutate({ data: { stateVersion } });
						}}
						className="bg-red-700 hover:bg-red-600 active:brightness-50"
					>
						Continue
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
