// Geodesign UX card game - ArcGIS Pro add-in.
// The pane that shows the game, and the two ribbon buttons.
using System;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using System.Windows.Input;
using ArcGIS.Core.CIM;
using ArcGIS.Desktop.Core;
using ArcGIS.Desktop.Framework;
using ArcGIS.Desktop.Framework.Contracts;
using MessageBox = ArcGIS.Desktop.Framework.Dialogs.MessageBox;

namespace GeodesignUX
{
  internal class GamePaneViewModel : ViewStatePane
  {
    private const string PaneId = "GeodesignUX_GamePane";
    private int _reloads = 0;

    public GamePaneViewModel(CIMView view) : base(view)
    {
      _sourceUri = GameServer.Address;
    }

    /// <summary>Opens the game pane, or brings it to the front if it is already open.</summary>
    internal static void Open()
    {
      try
      {
        GameServer.Start();
      }
      catch (Exception ex)
      {
        MessageBox.Show("The Geodesign UX card game couldn't start.\n\n" + ex.Message, "Geodesign UX");
        return;
      }

      var existing = FrameworkApplication.Panes.OfType<GamePaneViewModel>().FirstOrDefault();
      if (existing != null)
      {
        existing.Activate();
        return;
      }
      var view = new CIMGenericView { ViewType = PaneId };
      FrameworkApplication.Panes.Create(PaneId, new object[] { view });
    }

    internal static void OpenInBrowser()
    {
      try
      {
        var address = GameServer.Start();
        Process.Start(new ProcessStartInfo(address.ToString()) { UseShellExecute = true });
      }
      catch (Exception ex)
      {
        MessageBox.Show("The Geodesign UX card game couldn't open in your web browser.\n\n" + ex.Message, "Geodesign UX");
      }
    }

    private Uri _sourceUri;
    /// <summary>The page shown in the pane's browser.</summary>
    public Uri SourceUri
    {
      get => _sourceUri;
      set => SetProperty(ref _sourceUri, value, () => SourceUri);
    }

    /// <summary>Goes back to the game, e.g. after following a link to a website.</summary>
    public ICommand ReturnToGameCommand => new RelayCommand(() =>
    {
      var address = GameServer.Start();
      _reloads++;
      SourceUri = new Uri(address, "index.html?pane=" + _reloads);
    });

    public ICommand OpenInBrowserCommand => new RelayCommand(() => OpenInBrowser());

    public override CIMView ViewState
    {
      get
      {
        _cimView.InstanceID = (int)InstanceID;
        return _cimView;
      }
    }

    protected override async Task InitializeAsync()
    {
      await base.InitializeAsync();
      // a pane reopened with a saved project: start the game server first
      if (_sourceUri == null)
      {
        try { SourceUri = GameServer.Start(); }
        catch (Exception ex) { MessageBox.Show("The Geodesign UX card game couldn't start.\n\n" + ex.Message, "Geodesign UX"); }
      }
    }
  }

  /// <summary>Ribbon button: Geodesign UX Card Game.</summary>
  internal class OpenGameButton : Button
  {
    protected override void OnClick() => GamePaneViewModel.Open();
  }

  /// <summary>Ribbon button: Open in web browser.</summary>
  internal class OpenInBrowserButton : Button
  {
    protected override void OnClick() => GamePaneViewModel.OpenInBrowser();
  }
}
