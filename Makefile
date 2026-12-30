# Install Fedy

install-core:
	install -dm755 $(DESTDIR)/usr/bin/
	install -dm755 $(DESTDIR)/usr/share/fedy/

	for f in *; do case $$f in plugins|po|data) continue;; esac; \
		[ "$$f" -ef "$(DESTDIR)" ] || cp -r --preserve=mode,timestamps $$f $(DESTDIR)/usr/share/fedy/ || exit 1; done

	for f in po/*.po; do dir=$(DESTDIR)/usr/share/locale/$$(basename $$f .po)/LC_MESSAGES; \
		install -dm755 $$dir && msgfmt -o $$dir/fedy.mo $$f || exit 1; done

	install -Dpm 0755 fedy.exec $(DESTDIR)/usr/bin/fedy

	install -Dpm 0644 data/fedy.desktop $(DESTDIR)/usr/share/applications/org.rpmfusion.fedy.desktop
	install -Dpm 0644 data/fedy.appdata.xml $(DESTDIR)/usr/share/metainfo/fedy.appdata.xml

	install -Dpm 0644 data/fedy.svg $(DESTDIR)/usr/share/icons/hicolor/scalable/apps/fedy.svg
	install -Dpm 0644 data/fedy-symbolic.svg $(DESTDIR)/usr/share/icons/hicolor/scalable/apps/fedy-symbolic.svg

	install -Dpm 0644 data/run-as-root.policy $(DESTDIR)/usr/share/polkit-1/actions/org.rpmfusion.pkexec.run-as-root.policy

	@-if test -z $(DESTDIR); then gtk-update-icon-cache -f -t $(DESTDIR)/usr/share/icons/hicolor; fi


install-plugins:
	install -dm755 $(DESTDIR)/usr/share/fedy/plugins

	cp -r --preserve=mode,timestamps plugins/* $(DESTDIR)/usr/share/fedy/plugins/


install: install-core install-plugins


uninstall:
	rm -rf $(DESTDIR)/usr/share/fedy/

	rm -f $(DESTDIR)/usr/bin/fedy

	rm -f $(DESTDIR)/usr/share/locale/*/LC_MESSAGES/fedy.mo

	rm -f $(DESTDIR)/usr/share/applications/org.rpmfusion.fedy.desktop
	rm -f $(DESTDIR)/usr/share/metainfo/fedy.appdata.xml

	rm -f $(DESTDIR)/usr/share/icons/hicolor/scalable/apps/fedy.svg
	rm -f $(DESTDIR)/usr/share/icons/hicolor/scalable/apps/fedy-symbolic.svg

	rm -f $(DESTDIR)/usr/share/polkit-1/actions/org.rpmfusion.pkexec.run-as-root.policy

	@-if test -z $(DESTDIR); then gtk-update-icon-cache -f -t $(DESTDIR)/usr/share/icons/hicolor; fi


check:
	shellcheck -S error plugins/*/*.sh bin/run-as-root fedy fedy.exec
	for f in src/*.js src/*/*.js; do node --input-type=module --check < "$$f" || { echo "$$f"; exit 1; }; done
	desktop-file-validate data/fedy.desktop
	for f in po/*.po; do msgfmt --check-format --check-domain -o /dev/null $$f || exit 1; done
	python3 -I .github/check.py

# Refresh the translation template, then update a language with msgmerge
pot:
	xgettext --language=JavaScript --from-code=UTF-8 --package-name=fedy -o po/fedy.pot src/*.js src/*/*.js po/data.js
