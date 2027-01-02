import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import ActionPanel from "#/components/ActionPanel";
import Board from "#/components/Board";
import DeleteGameModal from "#/components/DeleteGameModal";
import HurricaneDeck from "#/components/HurricaneDeck";
import HurricaneMeter from "#/components/HurricaneMeter";
import ItemDeck from "#/components/ItemDeck";
import Legend from "#/components/Legend";
import Parts from "#/components/Parts";
import PlayerCards from "#/components/PlayerCards";
import { sumSandPoints } from "#/server/board/helpers";
import { getGameInfo, getUserInfo } from "#/server/game/helpers";
import type { GameAction, GameInfo, SetGameAction } from "#/server/game/types";
import { findPlayer, getCurrentPlayer } from "#/server/player/helpers";

export const Route = createFileRoute("/$gameId/started")({
	loader: async ({ params: { gameId } }) => {
		return await getUserInfo({ data: { gameId } });
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { gameId } = Route.useParams();
	const userInfo = Route.useLoaderData();
	const navigate = useNavigate();
	const [selectedAction, setSelectedAction]: [GameAction, SetGameAction] =
		useState<GameAction>(null);
	const {
		data: gameState,
		isLoading,
		error,
	} = useQuery({
		queryKey: ["game", gameId],
		queryFn: () =>
			getGameInfo({
				data: { gameId },
			}),
		retry: 1,
		refetchInterval: 2000,
		initialData: {
			isAdmin: false,
			stateVersion: 0,
			actionCount: 0,
			board: [],
			players: [],
			hurricaneDeck: [],
			drawnHurricaneCard: { type: "None" },
			hurricaneDrawStatus: null,
			hurricaneMeter: {
				meter: [],
				progress: 0,
			},
			itemDeck: [],
			drawnItemCard: "",
			partsCollected: [],
		},
		select: (data: GameInfo | undefined): GameInfo => ({
			isAdmin: data?.isAdmin ?? false,
			stateVersion: data?.stateVersion ?? 0,
			actionCount: data?.actionCount ?? 0,
			board: data?.board ?? [],
			players: data?.players ?? [],
			hurricaneDeck: data?.hurricaneDeck ?? [],
			hurricaneDrawStatus: data?.hurricaneDrawStatus ?? null,
			hurricaneMeter: data?.hurricaneMeter ?? { meter: [], progress: -1 },
			drawnHurricaneCard: data?.drawnHurricaneCard ?? { type: "None" },
			itemDeck: data?.itemDeck ?? [],
			drawnItemCard: data?.drawnItemCard ?? "",
			partsCollected: data?.partsCollected ?? [],
		}),
	});

	useEffect(() => {
		if (error) {
			navigate({ to: "/" });
		}
	}, [error, navigate]);

	if (isLoading)
		return (
			<div className="flex h-dvh justify-center">
				<div className="flex flex-col justify-center text-3xl">
					Loading Desert...
				</div>
			</div>
		);
	if (error) {
		return;
	}

	if (gameState.actionCount <= 0 && selectedAction !== null) {
		setSelectedAction(null);
	}

	const hikerPlayer = findPlayer(gameState.players, "hiker");

	return (
		<div className="box-border grid w-screen grid-cols-1 gap-6 p-10 lg:h-dvh lg:grid-cols-11 lg:gap-10 lg:pb-0 xl:grid-cols-2">
			<div className="flex h-full flex-col gap-4 lg:col-span-5 lg:min-h-0 lg:overflow-hidden lg:pb-10 xl:col-span-1">
				<HurricaneMeter hurricaneMeter={gameState.hurricaneMeter} />
				<div className="flex min-h-0 flex-1 items-center justify-center">
					{gameState.players.length > 0 && (
						<Board
							gameId={gameId}
							stateVersion={gameState.stateVersion}
							board={gameState.board}
							selectedAction={selectedAction}
							players={gameState.players}
							hikerPlayer={hikerPlayer}
							hasNoActions={gameState.actionCount === 0}
						/>
					)}
				</div>
			</div>

			<div className="h-full min-h-0 lg:col-span-6 lg:flex lg:flex-col xl:col-span-1">
				<div className="pr-2 lg:h-full lg:overflow-y-auto">
					<section className="flex flex-col-reverse gap-5 py-5 lg:flex-col">
						{gameState.board.length > 0 && gameState.players.length > 0 && (
							<ActionPanel
								gameId={gameId}
								stateVersion={gameState.stateVersion}
								actionCount={gameState.actionCount}
								board={gameState.board}
								players={gameState.players}
								hikerPlayer={hikerPlayer}
								isYou={
									userInfo[getCurrentPlayer(gameState.players).roleKey]
										?.isYou ?? false
								}
								selectedAction={selectedAction}
								setSelectedAction={setSelectedAction}
								drawnHurricaneCard={gameState.drawnHurricaneCard}
								hurricaneDrawStatus={gameState.hurricaneDrawStatus}
							/>
						)}
						<div className="flex flex-col gap-5">
							{gameState.players.length > 0 && (
								<PlayerCards
									turnCount={0}
									players={gameState.players}
									playerNames={userInfo}
									setSelectedAction={setSelectedAction}
								/>
							)}
							<HurricaneDeck
								hurricaneDeck={gameState.hurricaneDeck}
								drawnHurricaneCard={gameState.drawnHurricaneCard}
								sandPoints={48 - sumSandPoints(gameState.board)}
							/>
							<ItemDeck
								itemDeck={gameState.itemDeck}
								recentlyDrawnItemCard={gameState.drawnItemCard}
							/>
							<Parts partsCollected={gameState.partsCollected} />
							<Legend />
							{gameState.isAdmin && <DeleteGameModal gameId={gameId} />}
						</div>
					</section>
				</div>
			</div>
		</div>
	);
}
