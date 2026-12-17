# Geodesign UX card game: ArcGIS Pro add-in

This add-in puts the Geodesign UX card game inside ArcGIS Pro. A **Geodesign UX** tab on the ribbon has a **Geodesign UX Card Game** button. The button opens the game in a pane that works like a map view. Drag the pane's tab to dock it beside a map, or float it onto a second screen, and work through the stage gameboards while you look at the data.

It's the full browser game, with five stage gameboards, blank cards, the Methods Helper, post-its, icons and PDF export. It runs offline, because the game files are packed inside the add-in.

## Install

1. Download **[GeodesignUX.esriAddinX](https://github.com/CuretonP/Geodesign_UX/raw/main/arcgis-pro-addin/GeodesignUX.esriAddinX)** from this folder, or from the [ArcGIS Pro add-in (latest)](https://github.com/CuretonP/Geodesign_UX/releases/tag/arcgis-pro-addin-latest) release.
2. Close ArcGIS Pro, then double-click the file and choose **Install Add-In**.
3. Start ArcGIS Pro and open a project. The **Geodesign UX** tab is on the ribbon, and the add-in also appears on the **Add-In** tab.

Requirements: ArcGIS Pro 3.3 or later on Windows.

ArcGIS Pro may block add-ins that aren't digitally signed, depending on your organisation's settings. If the button doesn't appear, go to **Project > Add-In Manager > Options** and check the security setting, or ask your GIS administrator. **Add-In Manager** also lets you remove the add-in.

## Using it

- **Geodesign UX Card Game** opens the game pane, or brings it to the front if it's already open.
- **Open in web browser** opens the same game in your default browser. A session saved in the browser is kept separately from the pane's.
- **Back to game**, on the pane's top bar, returns to the game after you follow a link to a website, such as Our Book or Future Environments Lab. Your session is kept.
- The session saves automatically and is still there the next time you open the pane. **Export results as PDF** saves the PDF to your Downloads folder.

## How it works

ArcGIS Pro's own browser control (`ArcGIS.Desktop.Framework.Controls.WebViewBrowser`, which is Microsoft Edge WebView2) shows the game. The game is served from a small web server inside the add-in. It listens only on this computer, at `http://127.0.0.1:48731`, and only serves the game's own files. Serving the game this way, rather than opening files from disk, lets it play sounds, save sessions and export PDFs. The first time it runs, the game files are unpacked to `%LOCALAPPDATA%\FutureEnvironmentsLab\GeodesignUX`.

| File | What it does |
|---|---|
| `GeodesignUX/Config.daml` | Ribbon tab, buttons and pane |
| `GeodesignUX/GamePaneViewModel.cs` | The pane and the two buttons |
| `GeodesignUX/GamePaneView.xaml` | Pane layout: top bar and the browser |
| `GeodesignUX/GameServer.cs` | Unpacks the game and serves it on 127.0.0.1 |
| `GeodesignUX/GeodesignUX.csproj` | Builds the add-in and zips `../../public` into it |
| `ServerTest/` | A test of the game server that runs without ArcGIS Pro |

## Build it yourself

GitHub Actions builds the add-in on every change (`.github/workflows/arcgis-pro-addin.yml`). To build it on your own computer:

- **Visual Studio 2022** with the ArcGIS Pro SDK: open `GeodesignUX/GeodesignUX.csproj` and build. Press F5 to start ArcGIS Pro with the add-in.
- **Command line:** from a Developer Command Prompt for Visual Studio 2022, run `msbuild arcgis-pro-addin/GeodesignUX/GeodesignUX.csproj /restore /p:Configuration=Release`. This uses Esri's `Esri.ArcGISPro.Extensions30` NuGet package, so ArcGIS Pro doesn't need to be installed. Use Visual Studio's MSBuild rather than `dotnet build`, because Esri's packaging step only runs there. The add-in is written to `bin/Release`.

Build from a full copy of the repository, because the project packs the game from `public/`.
