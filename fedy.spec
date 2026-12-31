Name:           fedy
Version:        7.1.2
Release:        %autorelease
Summary:        Install codecs and additional software

License:        GPLv3+
URL:            https://github.com/rpmfusion-infra/fedy
Source0:        %{url}/archive/v%{version}/%{name}-%{version}.tar.gz

BuildArch:      noarch
BuildRequires:  desktop-file-utils
BuildRequires:  gettext
BuildRequires:  libappstream-glib
# Not used to build: keeps Enterprise Linux 8, which has no libadwaita, from getting a package
BuildRequires:  pkgconfig(libadwaita-1) >= 1.4
BuildRequires:  blueprint-compiler
BuildRequires:  make

%global obsolete_file L2V0Yy95dW0ucmVwb3MuZC9uZXR3b3JrOmltOnNpZ25hbC5yZXBvCg==

# Obsoletes introduced in f26
Provides: fedy-core = %{version}-%{release}
Obsoletes: fedy-core < 4.5.1-1
Provides: fedy-plugins = %{version}-%{release}
Obsoletes: fedy-plugins < 4.5.1-1
# Obsoletes introduced in f29
Obsoletes: fedy-release < 5.0.0-4
Provides: fedy-release = 5.0.0-4

# Signal desktop is currently broken
Obsoletes: signal-desktop < 8.5.0-1.2

# Mostly needed for all 3rd part repos
%if 0%{?fedora}
Requires: dnf5-plugins
Requires: libdnf5-plugin-expired-pgp-keys
%else
Requires: dnf-plugins-core
%endif
Requires: hicolor-icon-theme
Requires: gjs
Requires: gtk4
Requires: libadwaita >= 1.4
Requires: sed
Requires: tar
Requires: wget
Requires: jq
Requires: polkit


%description
Fedy lets you install multimedia codecs and additional software that Fedora
doesn't want to ship, like AAC,H264,H265 support, pre-built software, and
much more with just a few clicks.


%prep
%autosetup -p1


%build
%make_build ui


%install
%make_install

# Validate desktop file
desktop-file-validate \
  %{buildroot}%{_datadir}/applications/*%{name}.desktop

# Validate appdata file
appstream-util validate-relax --nonet \
  %{buildroot}%{_datadir}/metainfo/%{name}.appdata.xml

%find_lang %{name}

%pre
obsolete=/tmp/no-exists
obsolete=$(echo %{obsolete_file} | base64 -d)
if [ -f ${obsolete} ] ; then
  rm -f ${obsolete} &>/dev/null
fi || :


%files -f %{name}.lang
%license LICENSE
%doc CREDITS README.md
%{_bindir}/%{name}
%{_datadir}/%{name}
%{_datadir}/applications/*.%{name}.desktop
%{_datadir}/icons/hicolor/scalable/apps/%{name}.svg
%{_datadir}/icons/hicolor/scalable/apps/%{name}-symbolic.svg
%{_datadir}/polkit-1/actions/org.rpmfusion.pkexec.run-as-root.policy
%{_datadir}/metainfo/%{name}.appdata.xml


%changelog
%autochangelog
