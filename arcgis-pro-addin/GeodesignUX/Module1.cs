// Geodesign UX card game - ArcGIS Pro add-in.
using ArcGIS.Desktop.Framework;
using ArcGIS.Desktop.Framework.Contracts;

namespace GeodesignUX
{
  internal class Module1 : Module
  {
    private static Module1 _this = null;

    public static Module1 Current =>
      _this ??= (Module1)FrameworkApplication.FindModule("GeodesignUX_Module");

    protected override bool CanUnload() => true;

    protected override void Uninitialize()
    {
      GameServer.Stop();
      base.Uninitialize();
    }
  }
}
