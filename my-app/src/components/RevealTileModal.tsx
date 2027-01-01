import { useMutation } from "@tanstack/react-query";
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
import { revealTile } from "#/server/game/helpers";
import type { HurricaneDrawStatus } from "#/server/game/types";
import { useGameStateMutationConfig } from "./helpers";

export default function RevealTileModal({
	gameId,
	isYou,
	hasNoActions,
	revealed,
	stateVersion,
	hurricaneDrawStatus,
}: {
	gameId: string;
	isYou: boolean;
	hasNoActions: boolean;
	revealed: boolean;
	stateVersion: number;
	hurricaneDrawStatus: HurricaneDrawStatus;
}) {
	const { mutationConfig, isAnyGameActionPending } =
		useGameStateMutationConfig(gameId);
	const mutation = useMutation({
		mutationFn: revealTile,
		...mutationConfig,
	});
	const disabled =
		!isYou ||
		mutation.isPending ||
		hasNoActions ||
		revealed ||
		!!hurricaneDrawStatus ||
		isAnyGameActionPending;

	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button
					variant="default"
					disabled={disabled}
					className={`rounded-lg border px-3 py-6 text-base motion-safe:transition ${
						disabled
							? ""
							: "bg-green-700 hover:bg-green-600 active:brightness-50"
					}`}
				>
					Reveal Tile
				</Button>
			</AlertDialogTrigger>

			<AlertDialogContent className="w-fit backdrop-blur-xl">
				<AlertDialogHeader>
					<AlertDialogTitle className="text-2xl">
						Reveal this tile?
					</AlertDialogTitle>
					<AlertDialogDescription className="text-xl">
						This cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter className="*:p-6 *:text-xl">
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction
						disabled={disabled}
						onClick={() => {
							if (mutation.isPending) {
								return;
							}
							mutation.mutate({ data: { stateVersion } });
						}}
						className="bg-green-700 hover:bg-green-600 active:brightness-50"
					>
						Continue
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
